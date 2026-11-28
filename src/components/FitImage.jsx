import { useState } from "react";
import { Image, useWindowDimensions, View } from "react-native";

import { useImageRatios } from "../hooks/useImageRatios";
import TripImage from "./TripImage";

const DEFAULT_RATIO = 4 / 3;

// Shows the whole photo in its own proportions (no crop, no zoom). Very tall
// photos are limited to maxHeight and fitted inside it. Falls back to the
// category icon when there is no photo or it cannot be loaded. With
// cropToWidth, a photo taller than maxHeight fills the full width and is
// cropped slightly instead of leaving side bars. With fixedHeight the box has a constant size and the photo is fitted inside it.
function FitImage({ uri, category, maxHeight, fixedHeight, cropToWidth = false, className = "", fallbackHeight = 280 }) {
  const { height: windowHeight } = useWindowDimensions();
  const [width, setWidth] = useState(0);
  const [failedUri, setFailedUri] = useState(null);
  const ratios = useImageRatios([uri]);

  if (!uri || failedUri === uri) {
    return (
      <TripImage
        uri={null}
        category={category}
        className={className}
        iconSize={64}
        style={{ height: fixedHeight ?? fallbackHeight }}
      />
    );
  }

  const ratio = ratios[uri] ?? DEFAULT_RATIO;
  const limit = maxHeight ?? windowHeight * 0.7;
  const height = fixedHeight ?? (width > 0 ? Math.min(width / ratio, limit) : undefined);

  return (
    <View
      className={`w-full overflow-hidden bg-secondary ${className}`}
      style={height ? { height } : { aspectRatio: ratio }}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      <Image
        source={{ uri }}
        style={{ width: "100%", height: "100%" }}
        resizeMode={cropToWidth && width / ratio > limit ? "cover" : "contain"}
        onError={() => setFailedUri(uri)}
        accessibilityIgnoresInvertColors
      />
    </View>
  );
}

export default FitImage;
