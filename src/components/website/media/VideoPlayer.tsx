// "use client";
// import React from "react";

// interface VideoPlayerProps {
//   url: string;
// }

// const VideoPlayer: React.FC<VideoPlayerProps> = ({ url }) => {
//   if (!url) return null;

//   const cleanUrl = url.trim();
//   let embedUrl = "";

//   // 1️⃣ Direct video files
//   if (/\.(mp4|webm|ogg|mov)$/i.test(cleanUrl)) {
//     return (
//       <video
//         src={cleanUrl}
//         controls
//         className="w-full h-full object-cover rounded-lg bg-black"
//       />
//     );
//   }

//   // 2️⃣ YouTube
//   if (cleanUrl.includes("youtube.com/watch?v=")) {
//     const videoId = cleanUrl.split("v=")[1]?.split("&")[0];
//     embedUrl = `https://www.youtube.com/embed/${videoId}`;
//   } else if (cleanUrl.includes("youtu.be/")) {
//     const videoId = cleanUrl.split("youtu.be/")[1]?.split("?")[0];
//     embedUrl = `https://www.youtube.com/embed/${videoId}`;
//   }

//   // 3️⃣ Vimeo
//   else if (cleanUrl.includes("vimeo.com/")) {
//     const videoId = cleanUrl.split("vimeo.com/")[1]?.split("?")[0];
//     embedUrl = `https://player.vimeo.com/video/${videoId}`;
//   }

//   // 4️⃣ Facebook
//   else if (cleanUrl.includes("facebook.com")) {
//     if (cleanUrl.includes("facebook.com/plugins/video.php")) {
//       embedUrl = cleanUrl;
//     } else {
//       embedUrl = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
//         cleanUrl
//       )}&show_text=false`;
//     }
//   }

//   // 5️⃣ TikTok
//   else if (cleanUrl.includes("tiktok.com/")) {
//     embedUrl = `https://www.tiktok.com/embed/v2/${
//       cleanUrl.split("/video/")[1]?.split("?")[0]
//     }`;
//   }

//   // 6️⃣ Pexels or other hosting (try fetchable direct video)
//   else if (cleanUrl.includes("pexels.com/download/")) {
//     // Some Pexels URLs redirect to actual MP4 file
//     return (
//       <video
//         src={cleanUrl}
//         controls
//         className="w-full h-full object-cover rounded-lg bg-black"
//       />
//     );
//   }

//   // Default fallback
//   if (!embedUrl) {
//     return (
//       <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-500 text-sm p-4 text-center rounded-lg">
//         Unsupported or unrecognized video URL:
//         <br />
//         <span className="text-xs break-all">{cleanUrl}</span>
//       </div>
//     );
//   }

//   // Render iframe for supported platforms
//   return (
//     <div className="w-full h-full aspect-video bg-black">
//       <iframe
//         src={embedUrl}
//         title="Embedded video"
//         className="w-full h-full rounded-lg"
//         allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
//         allowFullScreen
//       ></iframe>
//     </div>
//   );
// };

// export default VideoPlayer;
"use client";
import React, { useState } from "react";
import { Search, Image, Video, Play } from "lucide-react";

// VideoPlayer Component
interface VideoPlayerProps {
  url: string;
  isCard?: boolean;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ url, isCard = false }) => {
  if (!url) return null;

  const cleanUrl = url.trim();
  let embedUrl = "";

  // 1️⃣ Direct video files
  if (/\.(mp4|webm|ogg|mov)$/i.test(cleanUrl)) {
    return (
      <video
        src={cleanUrl}
        controls={!isCard}
        className="w-full h-full object-cover bg-black"
        preload="metadata"
      />
    );
  }

  // 2️⃣ YouTube
  if (cleanUrl.includes("youtube.com/watch?v=")) {
    const videoId = cleanUrl.split("v=")[1]?.split("&")[0];
    embedUrl = `https://www.youtube.com/embed/${videoId}`;
  } else if (cleanUrl.includes("youtu.be/")) {
    const videoId = cleanUrl.split("youtu.be/")[1]?.split("?")[0];
    embedUrl = `https://www.youtube.com/embed/${videoId}`;
  }
  // 3️⃣ Vimeo
  else if (cleanUrl.includes("vimeo.com/")) {
    const videoId = cleanUrl.split("vimeo.com/")[1]?.split("?")[0];
    embedUrl = `https://player.vimeo.com/video/${videoId}`;
  }
  // 4️⃣ Facebook
  else if (cleanUrl.includes("facebook.com")) {
    if (cleanUrl.includes("facebook.com/plugins/video.php")) {
      embedUrl = cleanUrl;
    } else {
      embedUrl = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
        cleanUrl
      )}&show_text=false`;
    }
  }
  // 5️⃣ TikTok
  else if (cleanUrl.includes("tiktok.com/")) {
    embedUrl = `https://www.tiktok.com/embed/v2/${
      cleanUrl.split("/video/")[1]?.split("?")[0]
    }`;
  }
  // 6️⃣ Pexels or other hosting
  else if (cleanUrl.includes("pexels.com/download/")) {
    return (
      <video
        src={cleanUrl}
        controls={!isCard}
        className="w-full h-full object-cover bg-black"
        preload="metadata"
      />
    );
  }

  // Default fallback
  if (!embedUrl) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-orange-50 text-orange-600 text-xs sm:text-sm p-3 sm:p-4 text-center">
        <div>
          <Video className="w-8 h-8 mx-auto mb-2 text-orange-400" />
          <p className="font-medium">Unsupported video format</p>
          <p className="text-xs mt-1 text-orange-500 break-all line-clamp-2">
            {cleanUrl}
          </p>
        </div>
      </div>
    );
  }

  // Render iframe for supported platforms
  return (
    <div className="w-full h-full bg-black relative">
      <iframe
        src={embedUrl}
        title="Embedded video"
        className="w-full h-full absolute inset-0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
    </div>
  );
};

export default VideoPlayer;
