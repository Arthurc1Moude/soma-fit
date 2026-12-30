import SwiftUI
import WebKit
import UniformTypeIdentifiers

@main struct SomaApp: App {
    var body: some Scene { WindowGroup { Home() } }
}
struct Home: View {
    @AppStorage("local") private var local = false
    @State private var failed = false
    @State private var confirm = false
    var body: some View {
        VStack(spacing: 0) {
            HStack {
                Text(local ? "本机游客记录" : "Soma").foregroundStyle(.secondary)
                Spacer()
                Button(local ? "连接服务器" : "本机离线版") { confirm = true }
            }.font(.footnote).padding(.horizontal).padding(.vertical, 6)
            if failed {
                Text("连接失败，可切换到本机离线版。").padding()
                Button("重试") { failed = false }
            } else {
                Browser(local: local, failed: $failed).id(local)
            }
        }.alert("切换记录空间？", isPresented: $confirm) {
            Button("取消",role:.cancel){}
            Button("切换"){failed=false;local.toggle()}
        } message: {Text("离线版与在线版各自保存，切换前请完成保存。")}
    }
}
final class Handler: NSObject, WKScriptMessageHandler, WKURLSchemeHandler, WKNavigationDelegate, WKUIDelegate {
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let url = message.frameInfo.request.url,
              (url.scheme == "soma" || url.host == "soma-daily-move.futurebush256.chatgpt.site") else {return}
        UISelectionFeedbackGenerator().selectionChanged()
    }
    var failure: (() -> Void)?
    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url, url.host == "local",
              let root = Bundle.main.resourceURL?.appendingPathComponent("web") else {
            task.didFailWithError(URLError(.badURL));return
        }
        let file = root.appendingPathComponent(url.path == "/" ? "index.html" : url.path).standardizedFileURL
        guard file.path.hasPrefix(root.path + "/"), let data = try? Data(contentsOf:file) else {
            task.didFailWithError(URLError(.fileDoesNotExist));return
        }
        let mime = file.pathExtension == "js" ? "text/javascript" : UTType(filenameExtension:file.pathExtension)?.preferredMIMEType ?? "application/octet-stream"
        task.didReceive(URLResponse(url:url,mimeType:mime,expectedContentLength:data.count,textEncodingName:mime.hasPrefix("text/") ? "utf-8" : nil))
        task.didReceive(data);task.didFinish()
    }
    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled {failure?()}
    }
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = action.request.url, url.scheme == "https" { UIApplication.shared.open(url) }
        return nil
    }
    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        guard let root=webView.window?.rootViewController, root.presentedViewController == nil else {completionHandler(false);return}
        let alert=UIAlertController(title:"Soma",message:message,preferredStyle:.alert)
        alert.addAction(UIAlertAction(title:"取消",style:.cancel){_ in completionHandler(false)})
        alert.addAction(UIAlertAction(title:"确认",style:.default){_ in completionHandler(true)})
        root.present(alert,animated:true)
    }
}
struct Browser: UIViewRepresentable {
    let local: Bool
    @Binding var failed: Bool
    func makeCoordinator() -> Handler {Handler()}
    func makeUIView(context:Context) -> WKWebView {
        let config=WKWebViewConfiguration()
        config.setURLSchemeHandler(context.coordinator,forURLScheme:"soma")
        config.userContentController.add(context.coordinator, name:"somaTick")
        config.allowsInlineMediaPlayback=true
        let web=WKWebView(frame:.zero,configuration:config)
        web.navigationDelegate=context.coordinator;web.uiDelegate=context.coordinator
        context.coordinator.failure={failed=true}
        web.allowsBackForwardNavigationGestures=true
        web.load(URLRequest(url:URL(string:local ? "soma://local/" : "https://soma-daily-move.futurebush256.chatgpt.site/")!))
        return web
    }
    func updateUIView(_ view: WKWebView,context:Context){}
}
