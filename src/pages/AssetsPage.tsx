import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Film, Music, Trash2, Upload, Loader2, Play, X } from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function AssetsPage() {
  const [musicList, setMusicList] = useState<string[]>([]);
  const [backgroundList, setBackgroundList] = useState<string[]>([]);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingMusic, setUploadingMusic] = useState(false);
  const [previewVideo, setPreviewVideo] = useState<string | null>(null);
  const [previewAudio, setPreviewAudio] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    refreshMusic();
    refreshBackgrounds();
  }, []);

  const refreshMusic = async () => {
    try {
      const res = await api.getMusicList();
      setMusicList(res.music_files || []);
    } catch (err) {
      console.error("Failed to load music files:", err);
    }
  };

  const refreshBackgrounds = async () => {
    try {
      const res = await api.getBackgroundsList();
      setBackgroundList(res.background_files || []);
    } catch (err) {
      console.error("Failed to load background files:", err);
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    setUploadingVideo(true);
    try {
      await api.uploadVideo(file);
      toast({ title: "Video Uploaded", description: `${file.name} added to background footage.` });
      await refreshBackgrounds();
    } catch (err: any) {
      toast({ title: "Upload Failed", description: err.message || "Failed to upload video clip.", variant: "destructive" });
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleMusicUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    setUploadingMusic(true);
    try {
      await api.uploadMusic(file);
      toast({ title: "Music Uploaded", description: `${file.name} added to music library.` });
      await refreshMusic();
    } catch (err: any) {
      toast({ title: "Upload Failed", description: err.message || "Failed to upload music track.", variant: "destructive" });
    } finally {
      setUploadingMusic(false);
    }
  };

  const handleDeleteBackground = async (filename: string) => {
    if (previewVideo === filename) setPreviewVideo(null);
    try {
      await api.deleteBackground(filename);
      toast({ title: "Removed", description: `${filename} deleted.` });
      await refreshBackgrounds();
    } catch (err: any) {
      toast({ title: "Deletion Failed", description: err.message, variant: "destructive" });
    }
  };

  const handleDeleteMusic = async (filename: string) => {
    if (previewAudio === filename) setPreviewAudio(null);
    try {
      await api.deleteMusic(filename);
      toast({ title: "Removed", description: `${filename} deleted.` });
      await refreshMusic();
    } catch (err: any) {
      toast({ title: "Deletion Failed", description: err.message, variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Asset Library</h2>
        <p className="text-xs text-muted-foreground mt-1">
          Manage background footage video clips and ambient music tracks used during script compilation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Background Footage ── */}
        <Card className="border-border bg-card shadow-lg flex flex-col">
          <CardHeader className="pb-3 border-b border-border/50">
            <CardTitle className="text-base flex items-center gap-2">
              <Film className="h-4 w-4 text-primary" />
              Background Footage
              <span className="ml-auto text-xs font-normal text-muted-foreground">{backgroundList.length} clip{backgroundList.length !== 1 ? "s" : ""}</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Clips are randomly sliced into 4-second chunks, optionally flipped or speed-shifted, and concatenated to fit your narration.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 flex-1 flex flex-col space-y-4">
            {/* Upload Dropzone */}
            <div className="relative group border border-dashed border-border hover:border-primary/60 transition-colors duration-200 rounded-lg p-5 bg-secondary/30 text-center cursor-pointer flex flex-col items-center justify-center min-h-[110px]">
              <input
                type="file"
                accept="video/mp4,video/x-matroska,video/quicktime,video/x-msvideo"
                onChange={handleVideoUpload}
                disabled={uploadingVideo}
                className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
              />
              {uploadingVideo
                ? <Loader2 className="h-7 w-7 animate-spin text-primary" />
                : <Upload className="h-7 w-7 text-muted-foreground group-hover:text-primary transition-colors duration-200" />}
              <span className="text-xs font-semibold text-foreground mt-2.5">
                {uploadingVideo ? "Uploading..." : "Upload Background Clip"}
              </span>
              <span className="text-[10px] text-muted-foreground mt-0.5">MP4 · MOV · AVI · MKV</span>
            </div>

            {/* Video Preview player */}
            {previewVideo && (
              <div className="relative rounded-lg overflow-hidden border border-primary/30 bg-black">
                <button
                  className="absolute top-2 right-2 z-10 rounded-full bg-black/70 p-1 hover:bg-black/90 transition-colors"
                  onClick={() => setPreviewVideo(null)}
                >
                  <X className="h-3.5 w-3.5 text-white" />
                </button>
                <video
                  key={previewVideo}
                  src={`${API_BASE}/static-backgrounds/${encodeURIComponent(previewVideo)}`}
                  controls
                  autoPlay
                  className="w-full max-h-[200px] object-contain"
                />
                <p className="text-[10px] font-mono text-muted-foreground px-2 py-1 bg-card/80 truncate">{previewVideo}</p>
              </div>
            )}

            {/* Asset list */}
            <div className="space-y-2 flex-1 max-h-[320px] overflow-y-auto pr-1">
              {backgroundList.length === 0 ? (
                <div className="text-center py-10 text-xs text-muted-foreground bg-secondary/20 rounded border border-border/40">
                  No background clips uploaded yet.
                </div>
              ) : (
                backgroundList.map((bg) => (
                  <div
                    key={bg}
                    className={`flex items-center justify-between p-2.5 rounded-lg border transition-all duration-150 group cursor-pointer
                      ${previewVideo === bg
                        ? "bg-primary/10 border-primary/40"
                        : "bg-secondary/40 border-border/30 hover:border-border/60"}`}
                    onClick={() => setPreviewVideo(previewVideo === bg ? null : bg)}
                  >
                    <div className="flex items-center gap-2 truncate min-w-0">
                      <div className={`h-7 w-7 shrink-0 flex items-center justify-center rounded-md ${previewVideo === bg ? "bg-primary/20" : "bg-secondary"}`}>
                        {previewVideo === bg
                          ? <X className="h-3.5 w-3.5 text-primary" />
                          : <Play className="h-3.5 w-3.5 text-primary" />}
                      </div>
                      <span className="text-xs font-mono truncate text-foreground" title={bg}>{bg}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => { e.stopPropagation(); handleDeleteBackground(bg); }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* ── Background Music ── */}
        <Card className="border-border bg-card shadow-lg flex flex-col">
          <CardHeader className="pb-3 border-b border-border/50">
            <CardTitle className="text-base flex items-center gap-2">
              <Music className="h-4 w-4 text-accent" />
              Background Music
              <span className="ml-auto text-xs font-normal text-muted-foreground">{musicList.length} track{musicList.length !== 1 ? "s" : ""}</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Ambient music tracks mixed at a low volume underneath the narration audio.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 flex-1 flex flex-col space-y-4">
            {/* Upload Dropzone */}
            <div className="relative group border border-dashed border-border hover:border-accent/60 transition-colors duration-200 rounded-lg p-5 bg-secondary/30 text-center cursor-pointer flex flex-col items-center justify-center min-h-[110px]">
              <input
                type="file"
                accept="audio/mpeg,audio/wav,audio/x-m4a,audio/aac"
                onChange={handleMusicUpload}
                disabled={uploadingMusic}
                className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
              />
              {uploadingMusic
                ? <Loader2 className="h-7 w-7 animate-spin text-accent" />
                : <Upload className="h-7 w-7 text-muted-foreground group-hover:text-accent transition-colors duration-200" />}
              <span className="text-xs font-semibold text-foreground mt-2.5">
                {uploadingMusic ? "Uploading..." : "Upload Music Track"}
              </span>
              <span className="text-[10px] text-muted-foreground mt-0.5">MP3 · WAV · M4A · AAC</span>
            </div>

            {/* Audio Preview player */}
            {previewAudio && (
              <div className="rounded-lg border border-accent/30 bg-secondary/50 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-muted-foreground truncate max-w-[80%]">{previewAudio}</span>
                  <button
                    className="rounded-full p-1 hover:bg-muted transition-colors"
                    onClick={() => setPreviewAudio(null)}
                  >
                    <X className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                </div>
                <audio
                  key={previewAudio}
                  src={`${API_BASE}/static-music/${encodeURIComponent(previewAudio)}`}
                  controls
                  autoPlay
                  className="w-full h-8"
                />
              </div>
            )}

            {/* Asset list */}
            <div className="space-y-2 flex-1 max-h-[320px] overflow-y-auto pr-1">
              {musicList.length === 0 ? (
                <div className="text-center py-10 text-xs text-muted-foreground bg-secondary/20 rounded border border-border/40">
                  No music tracks uploaded yet.
                </div>
              ) : (
                musicList.map((m) => (
                  <div
                    key={m}
                    className={`flex items-center justify-between p-2.5 rounded-lg border transition-all duration-150 group cursor-pointer
                      ${previewAudio === m
                        ? "bg-accent/10 border-accent/40"
                        : "bg-secondary/40 border-border/30 hover:border-border/60"}`}
                    onClick={() => setPreviewAudio(previewAudio === m ? null : m)}
                  >
                    <div className="flex items-center gap-2 truncate min-w-0">
                      <div className={`h-7 w-7 shrink-0 flex items-center justify-center rounded-md ${previewAudio === m ? "bg-accent/20" : "bg-secondary"}`}>
                        {previewAudio === m
                          ? <X className="h-3.5 w-3.5 text-accent" />
                          : <Play className="h-3.5 w-3.5 text-accent" />}
                      </div>
                      <span className="text-xs font-mono truncate text-foreground" title={m}>{m}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => { e.stopPropagation(); handleDeleteMusic(m); }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
