import AppKit
import CoreText
let input = FileHandle.standardInput.readDataToEndOfFile()
let job = try JSONSerialization.jsonObject(with: input) as! [String:Any]
let width=1920, height=1080
var pixels=[UInt8](repeating:0,count:width*height*4)
let context=CGContext(data:&pixels,width:width,height:height,bitsPerComponent:8,bytesPerRow:width*4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
context.setFillColor(CGColor(gray:1,alpha:1))
for op in job["ops"] as! [[String:Any]] {
 let size=op["size"] as! Double
 let font=CTFontCreateUIFontForLanguage(.system,size,nil)!
 let word=op["word"] as! String
 let line=CTLineCreateWithAttributedString(NSAttributedString(string:word,attributes:[NSAttributedString.Key(kCTFontAttributeName as String):font,NSAttributedString.Key(kCTForegroundColorFromContextAttributeName as String):true]))
 let measured=CTLineGetTypographicBounds(line,nil,nil,nil)
 let x=(op["x"] as! Double)+((op["width"] as? Double ?? measured)-measured)/2
 context.textPosition=CGPoint(x:x,y:Double(height)-(op["y"] as! Double))
 CTLineDraw(line,context)
}
let output=pixels.enumerated().compactMap{ i,v -> [Int]? in i%4==3 && v>0 ? [i/4%width,i/4/width,Int(v)] : nil }
print(String(data:try JSONSerialization.data(withJSONObject:output),encoding:.utf8)!)
