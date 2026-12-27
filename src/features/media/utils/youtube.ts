export const getYouTubeId = (url?: string) => url?.match(/[?&]v=([\w-]{11})/)?.[1];
