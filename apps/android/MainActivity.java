package fit.soma.daily;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.view.WindowInsets;
public final class MainActivity extends Activity {
 private WebView view;
 public void onCreate(Bundle state){
  super.onCreate(state);
  view=new WebView(this);
  setContentView(view);
  if(android.os.Build.VERSION.SDK_INT>=35)view.setOnApplyWindowInsetsListener((v,insets)->{
   android.graphics.Insets pad=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
   v.setPadding(pad.left,pad.top,pad.right,pad.bottom);return insets;
  });
  WebSettings prefs=view.getSettings();
  prefs.setJavaScriptEnabled(true);
  prefs.setDomStorageEnabled(true);
  prefs.setAllowFileAccess(false);
  prefs.setAllowContentAccess(false);
  prefs.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  view.setWebChromeClient(new WebChromeClient());
  view.setWebViewClient(new WebViewClient(){
   public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){
    android.net.Uri u=req.getUrl();
    if(!"https".equals(u.getScheme())||!"soma-daily-move.futurebush256.chatgpt.site".equals(u.getAuthority())||!"GET".equals(req.getMethod()))return null;
    String name=u.getPath();
    if("/".equals(name))name="/index.html";
    if(name==null||!name.matches("/(assets/)?[a-zA-Z0-9_.-]+[.](js|html|css|png|jpg)"))return null;
    String mime=name.endsWith(".js")?"text/javascript":name.endsWith(".css")?"text/css":name.endsWith(".html")?"text/html":name.endsWith(".png")?"image/png":"image/jpeg";
    try{return new WebResourceResponse(mime,mime.startsWith("text/")?"utf-8":null,getAssets().open(name.substring(1)));}catch(java.io.IOException e){return null;}
   }
   public boolean shouldOverrideUrlLoading(WebView web,WebResourceRequest request){
    android.net.Uri url=request.getUrl();
    if(!"https".equals(url.getScheme()))return true;
    String h=url.getHost();
    if(!request.isForMainFrame()||"soma-daily-move.futurebush256.chatgpt.site".equals(h)||"chatgpt.com".equals(h)||"openai.com".equals(h)||(h!=null&&(h.endsWith(".openai.com")||h.endsWith(".chatgpt.com"))))return false;
    if(request.hasGesture())try{startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW,url));}catch(android.content.ActivityNotFoundException ignored){}
    return true;
   }
  });
  if(state==null||view.restoreState(state)==null)view.loadUrl("https://soma-daily-move.futurebush256.chatgpt.site/");
 }
 protected void onSaveInstanceState(Bundle state){super.onSaveInstanceState(state);view.saveState(state);}
 public void onBackPressed(){if(view.canGoBack())view.goBack();else super.onBackPressed();}
}
