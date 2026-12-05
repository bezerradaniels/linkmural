import AVFoundation
import CoreGraphics
import Foundation
import ImageIO

guard CommandLine.arguments.count == 6,
      let width = Int(CommandLine.arguments[3]),
      let height = Int(CommandLine.arguments[4]),
      let fps = Int32(CommandLine.arguments[5])
else {
    fputs("Usage: swift encode-mp4.swift <framesDir> <outputMp4> <width> <height> <fps>\n", stderr)
    exit(1)
}

let framesDir = CommandLine.arguments[1]
let outputPath = CommandLine.arguments[2]
let outputURL = URL(fileURLWithPath: outputPath)

let fm = FileManager.default
if fm.fileExists(atPath: outputPath) {
    try fm.removeItem(atPath: outputPath)
}

let frameFiles = try fm.contentsOfDirectory(atPath: framesDir)
    .filter { $0.hasSuffix(".png") }
    .sorted()

guard !frameFiles.isEmpty else {
    fputs("No PNG frames found in \(framesDir)\n", stderr)
    exit(1)
}

let writer = try AVAssetWriter(outputURL: outputURL, fileType: .mp4)
let videoSettings: [String: Any] = [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: width,
    AVVideoHeightKey: height,
    AVVideoCompressionPropertiesKey: [
        AVVideoAverageBitRateKey: width * height * 6,
        AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
        AVVideoMaxKeyFrameIntervalKey: Int(fps),
    ],
]

let writerInput = AVAssetWriterInput(mediaType: .video, outputSettings: videoSettings)
writerInput.expectsMediaDataInRealTime = false

let pixelBufferAttrs: [String: Any] = [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
    kCVPixelBufferWidthKey as String: width,
    kCVPixelBufferHeightKey as String: height,
    kCVPixelBufferCGImageCompatibilityKey as String: true,
    kCVPixelBufferCGBitmapContextCompatibilityKey as String: true,
]

let adaptor = AVAssetWriterInputPixelBufferAdaptor(
    assetWriterInput: writerInput,
    sourcePixelBufferAttributes: pixelBufferAttrs
)

guard writer.canAdd(writerInput) else {
    fputs("Cannot add writer input\n", stderr)
    exit(1)
}
writer.add(writerInput)

guard writer.startWriting() else {
    fputs("Failed to start writing: \(writer.error?.localizedDescription ?? "unknown")\n", stderr)
    exit(1)
}
writer.startSession(atSourceTime: .zero)

let colorSpace = CGColorSpaceCreateDeviceRGB()
let bitmapInfo = CGBitmapInfo.byteOrder32Little.rawValue | CGImageAlphaInfo.premultipliedFirst.rawValue

for (index, filename) in frameFiles.enumerated() {
    while !writerInput.isReadyForMoreMediaData {
        Thread.sleep(forTimeInterval: 0.005)
    }

    let fileURL = URL(fileURLWithPath: framesDir).appendingPathComponent(filename)
    guard let source = CGImageSourceCreateWithURL(fileURL as CFURL, nil),
          let cgImage = CGImageSourceCreateImageAtIndex(source, 0, nil)
    else {
        fputs("Failed to load frame \(filename)\n", stderr)
        exit(1)
    }

    guard let pool = adaptor.pixelBufferPool else {
        fputs("Pixel buffer pool unavailable\n", stderr)
        exit(1)
    }

    var pixelBufferOut: CVPixelBuffer?
    let status = CVPixelBufferPoolCreatePixelBuffer(kCFAllocatorDefault, pool, &pixelBufferOut)
    guard status == kCVReturnSuccess, let pixelBuffer = pixelBufferOut else {
        fputs("Failed to allocate pixel buffer for frame \(index)\n", stderr)
        exit(1)
    }

    CVPixelBufferLockBaseAddress(pixelBuffer, [])
    if let baseAddress = CVPixelBufferGetBaseAddress(pixelBuffer) {
        let bytesPerRow = CVPixelBufferGetBytesPerRow(pixelBuffer)
        if let ctx = CGContext(
            data: baseAddress,
            width: width,
            height: height,
            bitsPerComponent: 8,
            bytesPerRow: bytesPerRow,
            space: colorSpace,
            bitmapInfo: bitmapInfo
        ) {
            ctx.draw(cgImage, in: CGRect(x: 0, y: 0, width: width, height: height))
        }
    }
    CVPixelBufferUnlockBaseAddress(pixelBuffer, [])

    let presentationTime = CMTime(value: CMTimeValue(index), timescale: fps)
    if !adaptor.append(pixelBuffer, withPresentationTime: presentationTime) {
        fputs("Failed to append frame \(index): \(writer.error?.localizedDescription ?? "unknown")\n", stderr)
        exit(1)
    }
}

writerInput.markAsFinished()
let semaphore = DispatchSemaphore(value: 0)
writer.finishWriting {
    semaphore.signal()
}
semaphore.wait()

if writer.status != .completed {
    fputs("Writer failed: \(writer.error?.localizedDescription ?? "unknown")\n", stderr)
    exit(1)
}

print("Encoded \(frameFiles.count) frames -> \(outputPath)")
