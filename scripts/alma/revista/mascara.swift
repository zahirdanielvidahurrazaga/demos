// Silueta de la persona en cada JPG (Vision, macOS 14+) → JPG gris del mismo nombre.
//   mascara <carpeta de cuadros> <carpeta de salida>
import Foundation
import Vision
import CoreImage
import ImageIO
import UniformTypeIdentifiers
let args = CommandLine.arguments
let ent = URL(fileURLWithPath: args[1]), sal = URL(fileURLWithPath: args[2]); let ctx = CIContext()
let archivos = try FileManager.default.contentsOfDirectory(at: ent, includingPropertiesForKeys: nil).filter { $0.pathExtension == "jpg" }.sorted { $0.path < $1.path }
var vacios = 0
for f in archivos { try autoreleasepool {
  guard let src = CGImageSourceCreateWithURL(f as CFURL, nil), let img = CGImageSourceCreateImageAtIndex(src, 0, nil) else { return }
  let h = VNImageRequestHandler(cgImage: img); let req = VNGenerateForegroundInstanceMaskRequest(); try h.perform([req])
  let ext = CGRect(x: 0, y: 0, width: img.width, height: img.height); var ci = CIImage(color: .black).cropped(to: ext)
  if let r = req.results?.first { ci = CIImage(cvPixelBuffer: try r.generateScaledMaskForImage(forInstances: r.allInstances, from: h)) } else { vacios += 1 }
  let cg = ctx.createCGImage(ci, from: ext, format: .L8, colorSpace: CGColorSpace(name: CGColorSpace.linearGray)!)!
  let d = CGImageDestinationCreateWithURL(sal.appendingPathComponent(f.lastPathComponent) as CFURL, UTType.jpeg.identifier as CFString, 1, nil)!
  CGImageDestinationAddImage(d, cg, [kCGImageDestinationLossyCompressionQuality: 0.95] as CFDictionary); CGImageDestinationFinalize(d)
} }
print("\(ent.lastPathComponent): \(archivos.count) cuadros, \(vacios) sin figura")
