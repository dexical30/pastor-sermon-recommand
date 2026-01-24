import { useMemo } from "react";
import { WebView, WebViewProps } from "react-native-webview";

const htmlTemplate = (videoId: string) => `
<!DOCTYPE html>
<html>
  <head>
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1.0"
    />
  </head>
  <body style="margin:0;background:black;">
    <iframe
      width="100%"
      height="100%"
      src="https://www.youtube-nocookie.com/embed/${videoId}?playsinline=1&autoplay=1&mute=1"
      frameborder="0"
      allow="autoplay; encrypted-media; picture-in-picture"
      allowfullscreen
      referrerpolicy="strict-origin-when-cross-origin"
    ></iframe>
  </body>
</html>
`;

interface SermonPlayerProps extends WebViewProps {
  videoId: string;
}

export const SermonPlayer = ({ videoId, ...props }: SermonPlayerProps) => {

  const html = useMemo(() => htmlTemplate(videoId), [videoId]);

  return (
    <WebView 
      source={{ html }} 
      allowsFullscreenVideo={true}
      mediaPlaybackRequiresUserAction={false}
      javaScriptEnabled={true}
      domStorageEnabled={true}
      allowsInlineMediaPlayback={true} 
      {...props} 
      />
    );
};