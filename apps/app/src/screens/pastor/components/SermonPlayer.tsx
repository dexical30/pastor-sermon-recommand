import { useMemo } from "react";
import { Dimensions, View } from "react-native";
import { WebView, WebViewProps } from "react-native-webview";

const htmlTemplate = (videoId: string, { width, height }: { width: number, height: number }) => `
<!DOCTYPE html>
<html>
  <head>
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1.0"
    />

    <meta name="referrer" content="strict-origin-when-cross-origin" />
  </head>
  <body style="margin:0;background:black;">
    <iframe 
      width="${width}" height="${height}" 
      src="https://www.youtube-nocookie.com/embed/${videoId}?playsinline=1&autoplay=1&mute=0&controls=1" 
      title="YouTube video player" frameborder="0" 
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
      referrerpolicy="strict-origin-when-cross-origin"
      referrer="https://com.zenithmaker.churchpastorapp"
    ></iframe>
  </body>
</html>
`;

interface SermonPlayerProps extends WebViewProps {
  videoId: string;
}

export const SermonPlayer = ({ videoId, ...props }: SermonPlayerProps) => {

  
  const size = useMemo(() => {
    const width = Dimensions.get('window').width;
    const height = (width * 9) / 16;
    return { width, height };
  }, []);

  const html = useMemo(() => {
    return htmlTemplate(videoId, size);
  }, [videoId, size]);

  return (
    <View style={{ width: size.width, height: size.height }}>
      <WebView 
        source={{ html, baseUrl: 'https://com.zenithmaker.churchpastorapp' }} 
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        originWhitelist={['*']}
        {...props} 
        />
      </View>
    );
    
};