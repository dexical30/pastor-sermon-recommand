import { useMemo } from "react";
import { Dimensions, View } from "react-native";

interface SermonPlayerProps {
  videoId: string;
}

export const SermonPlayer = ({ videoId }: SermonPlayerProps) => {
  const size = useMemo(() => {
    let width = Dimensions.get("window").width;

    if (width > 700) {
      width = 700;
    }

    const height = (width * 9) / 16;
    return { width, height };
  }, []);

  const iframeSrc = useMemo(() => {
    return `https://www.youtube-nocookie.com/embed/${videoId}?playsinline=1&autoplay=1&mute=0&controls=1`;
  }, [videoId]);

  return (
    <View style={{ width: size.width, height: size.height }}>
      <iframe
        width={size.width}
        height={size.height}
        src={iframeSrc}
        title="YouTube video player"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        style={{
          border: 0,
          width: "100%",
          height: "100%",
        }}
      />
    </View>
  );
};
