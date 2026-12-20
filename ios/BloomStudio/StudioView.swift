import Photos
import SwiftUI
import UIKit
import WebKit

/// Hosts the game. Its files are bundled with the app, so it plays without a connection.
struct StudioView: UIViewRepresentable {
    func makeCoordinator() -> Bridge { Bridge() }

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.setURLSchemeHandler(BundledFiles(), forURLScheme: BundledFiles.scheme)
        configuration.mediaTypesRequiringUserActionForPlayback = []
        configuration.userContentController.addScriptMessageHandler(context.coordinator, contentWorld: .page, name: "bloom")

        let view = WKWebView(frame: .zero, configuration: configuration)
        view.isOpaque = false
        view.backgroundColor = UIColor(named: "Cream")
        view.scrollView.isScrollEnabled = false
        view.scrollView.contentInsetAdjustmentBehavior = .never
        view.load(URLRequest(url: BundledFiles.start))
        return view
    }

    func updateUIView(_ view: WKWebView, context: Context) {}
}

/// Serves the bundled game at a stable address, which lets saved bouquets persist between launches.
final class BundledFiles: NSObject, WKURLSchemeHandler {
    static let scheme = "bloom"
    static let start = URL(string: "bloom://studio/index.html")!

    private static let types = [
        "html": "text/html", "css": "text/css", "js": "text/javascript", "png": "image/png",
        "jpg": "image/jpeg", "woff2": "font/woff2", "webmanifest": "application/manifest+json",
    ]

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url, let root = Bundle.main.resourceURL?.standardizedFileURL else {
            return task.didFailWithError(URLError(.badURL))
        }
        let file = root.appendingPathComponent(url.path).standardizedFileURL
        guard file.path.hasPrefix(root.path + "/"), let data = try? Data(contentsOf: file),
              let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: [
                  "Content-Type": Self.types[file.pathExtension] ?? "application/octet-stream",
                  "Content-Length": String(data.count),
              ])
        else {
            return task.didFailWithError(URLError(.fileDoesNotExist))
        }
        task.didReceive(response)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

/// What the game asks of the phone: a light tap when a flower lands, and saving a photograph.
final class Bridge: NSObject, WKScriptMessageHandlerWithReply {
    private let soft = UIImpactFeedbackGenerator(style: .soft)
    private let done = UINotificationFeedbackGenerator()

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        guard let body = message.body as? [String: Any], let type = body["type"] as? String else {
            return replyHandler(nil, "Unknown message")
        }
        switch type {
        case "tap":
            if body["kind"] as? String == "finish" { done.notificationOccurred(.success) } else { soft.impactOccurred() }
            replyHandler(true, nil)
        case "photo":
            guard let text = body["image"] as? String, let data = Data(base64Encoded: text), UIImage(data: data) != nil else {
                return replyHandler(nil, "The image could not be read")
            }
            save(data) { ok in replyHandler(ok, nil) }
        default:
            replyHandler(nil, "Unknown message")
        }
    }

    private func save(_ data: Data, completion: @escaping (Bool) -> Void) {
        PHPhotoLibrary.requestAuthorization(for: .addOnly) { status in
            guard status == .authorized || status == .limited else {
                return DispatchQueue.main.async { completion(false) }
            }
            PHPhotoLibrary.shared().performChanges {
                PHAssetCreationRequest.forAsset().addResource(with: .photo, data: data, options: nil)
            } completionHandler: { ok, _ in
                DispatchQueue.main.async { completion(ok) }
            }
        }
    }
}
