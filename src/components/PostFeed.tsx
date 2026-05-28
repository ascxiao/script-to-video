import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { PenTool, Sparkles, Video, Play, Loader2, Music, Volume2, Film, Trash2, Upload } from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export function PostFeed() {
  const [activeTab, setActiveTab] = useState("write");
  const [title, setTitle] = useState("");
  const [script, setScript] = useState("");
  const [videoMode, setVideoMode] = useState("short_reel");
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [musicFile, setMusicFile] = useState("random");
  const [musicVolume, setMusicVolume] = useState(0.1);
  const [musicList, setMusicList] = useState<string[]>([]);
  const [backgroundList, setBackgroundList] = useState<string[]>([]);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingMusic, setUploadingMusic] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // AI draft state
  const [niche, setNiche] = useState("relationship_drama");
  const [customTopic, setCustomTopic] = useState("");
  const [aiGenerating, setAiGenerating] = useState(false);

  const { toast } = useToast();
  const qc = useQueryClient();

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
    setUploadingVideo(true);
    try {
      await api.uploadVideo(file);
      toast({
        title: "Video Uploaded",
        description: `Successfully uploaded ${file.name} to background footage.`,
      });
      await refreshBackgrounds();
    } catch (err: any) {
      toast({
        title: "Upload Failed",
        description: err.message || "Failed to upload video clip.",
        variant: "destructive",
      });
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleMusicUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMusic(true);
    try {
      await api.uploadMusic(file);
      toast({
        title: "Music Uploaded",
        description: `Successfully uploaded ${file.name} to background tracks.`,
      });
      await refreshMusic();
    } catch (err: any) {
      toast({
        title: "Upload Failed",
        description: err.message || "Failed to upload music track.",
        variant: "destructive",
      });
    } finally {
      setUploadingMusic(false);
    }
  };

  const handleDeleteBackground = async (filename: string) => {
    try {
      await api.deleteBackground(filename);
      toast({
        title: "Asset Deleted",
        description: `${filename} has been removed.`,
      });
      await refreshBackgrounds();
    } catch (err: any) {
      toast({
        title: "Deletion Failed",
        description: err.message || "Failed to delete background asset.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteMusic = async (filename: string) => {
    try {
      await api.deleteMusic(filename);
      toast({
        title: "Asset Deleted",
        description: `${filename} has been removed.`,
      });
      await refreshMusic();
    } catch (err: any) {
      toast({
        title: "Deletion Failed",
        description: err.message || "Failed to delete music asset.",
        variant: "destructive",
      });
    }
  };

  const handleGenerate = async () => {
    if (!title.trim() || !script.trim()) {
      toast({
        title: "Missing fields",
        description: "Please fill in both the title and the script.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      // First update the video and music configurations via API so they are used for this run
      await api.updateConfig({
        video: {
          mode: videoMode,
          music_enabled: musicEnabled,
          music_file: musicFile,
          music_volume: musicVolume,
        }
      });

      // Run pipeline custom script
      const res = await api.runPipelineCustom({
        title: title.trim(),
        content: script.trim(),
        format_mode: "story",
        video_mode: videoMode,
        tts_enabled: true,
      });

      if (res.started) {
        toast({
          title: "Production Started",
          description: "Your voiceover and video generation pipeline has been queued successfully!",
        });
        qc.invalidateQueries({ queryKey: ["pipeline"] });
      }
    } catch (e: any) {
      toast({
        title: "Failed to queue production",
        description: e.message || "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAiDraft = async () => {
    setAiGenerating(true);
    try {
      toast({
        title: "Generating Draft",
        description: "Gemini is composing a high-engagement short video script...",
      });
      
      // Request AI generation (simulated draft loading into editor)
      // By calling standard AI generator which will save draft to posts list
      const res = await api.runPipelineAI({
        content_style: "story",
        niche: niche,
        custom_topic: customTopic || undefined,
        video_mode: videoMode,
        tts_enabled: true,
      });

      if (res.started) {
        toast({
          title: "AI Script Generated!",
          description: "The AI script has been submitted directly to the video timeline pipeline.",
        });
        qc.invalidateQueries({ queryKey: ["pipeline"] });
      }
    } catch (e: any) {
      toast({
        title: "Draft failed",
        description: e.message || "Could not generate AI script draft.",
        variant: "destructive",
      });
    } finally {
      setAiGenerating(false);
    }
  };

  return (
    <Card className="border-border bg-card shadow-lg">
      <CardHeader className="pb-3 border-b border-border/50">
        <CardTitle className="text-base flex items-center gap-2">
          <Video className="h-4 w-4 text-primary" />
          <span>Script Workspace</span>
        </CardTitle>
        <CardDescription className="text-xs">
          Input your script or generate one using AI, pick your layout, and compile your timeline.
        </CardDescription>
      </CardHeader>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="px-6 pt-3">
          <TabsList className="grid grid-cols-2 bg-secondary/80 w-full rounded-md p-1 h-9">
            <TabsTrigger value="write" className="text-xs gap-1.5 py-1">
              <PenTool className="h-3.5 w-3.5" />
              Write Script
            </TabsTrigger>
            <TabsTrigger value="ai" className="text-xs gap-1.5 py-1">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              AI Script Assistant
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="write" className="p-6 space-y-4 outline-none">
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Video Title</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. My Secret Life as a Professional Chef"
              className="h-9 text-xs bg-secondary border-border focus:ring-primary focus:border-primary"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground flex justify-between">
              <span>Script Narration</span>
              <span className="text-[10px] opacity-60">{script.length} characters</span>
            </Label>
            <Textarea
              value={script}
              onChange={(e) => setScript(e.target.value)}
              placeholder="Type your narrator's script here. Each paragraph represents a fresh subtitle sequence..."
              className="min-h-[160px] text-xs bg-secondary border-border resize-none focus:ring-primary focus:border-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Aspect Ratio / Layout</Label>
              <Select value={videoMode} onValueChange={setVideoMode}>
                <SelectTrigger className="h-9 text-xs bg-secondary border-border">
                  <SelectValue placeholder="Select Layout" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="short_reel">9:16 Short Reel (&lt; 30s)</SelectItem>
                  <SelectItem value="reel">9:16 Reels / Shorts (&lt; 90s)</SelectItem>
                  <SelectItem value="full_video">16:9 Widescreen (Horizontal)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground flex items-center justify-between">
                <span>Background Music</span>
                <Switch checked={musicEnabled} onCheckedChange={setMusicEnabled} className="scale-75 origin-right" />
              </Label>
              <Select value={musicFile} onValueChange={setMusicFile} disabled={!musicEnabled}>
                <SelectTrigger className="h-9 text-xs bg-secondary border-border">
                  <SelectValue placeholder="Select Track" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="random">🎵 Random Ambient Track</SelectItem>
                  {musicList.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m.replace(/\.[^/.]+$/, "")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {musicEnabled && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Volume2 className="h-3.5 w-3.5" /> Background Volume
                </span>
                <span className="font-mono text-[10px]">{Math.round(musicVolume * 100)}%</span>
              </div>
              <Slider
                value={[musicVolume]}
                onValueChange={(val) => setMusicVolume(val[0])}
                min={0.01}
                max={0.4}
                step={0.01}
                className="w-full"
              />
            </div>
          )}

          <Button
            onClick={handleGenerate}
            disabled={submitting}
            className="w-full h-10 mt-2 gap-2 font-medium text-sm transition-all duration-200 shadow-md glow-primary bg-primary hover:bg-primary/95 text-primary-foreground"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4 fill-current" />
            )}
            Compile Video Timeline
          </Button>
        </TabsContent>

        <TabsContent value="ai" className="p-6 space-y-4 outline-none">
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Select Script Genre / Style</Label>
            <Select value={niche} onValueChange={setNiche}>
              <SelectTrigger className="h-9 text-xs bg-secondary border-border">
                <SelectValue placeholder="Select Style" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem value="relationship_drama">Relationship Tales (High Retention)</SelectItem>
                <SelectItem value="relationship_story">Heartfelt Short Stories</SelectItem>
                <SelectItem value="scifi_fantasy">Sci-Fi & Cosmic Horror Thrillers</SelectItem>
                <SelectItem value="history_mysteries">Historical Mysteries & Conspiracy Theories</SelectItem>
                <SelectItem value="hot_takes">Hot Takes & Unpopular Opinions</SelectItem>
                <SelectItem value="put_a_finger_down">Put A Finger Down (Interactive Checklist)</SelectItem>
                <SelectItem value="interactive_riddles">Riddles & Mind-Benders</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Topic Prompt / Focus Area (Optional)</Label>
            <Textarea
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="e.g. Write about a lost astronaut who receives a radio signal from a matching human craft, but he has been dead for 500 years..."
              className="min-h-[120px] text-xs bg-secondary border-border resize-none focus:ring-primary focus:border-primary"
            />
          </div>

          <Button
            onClick={handleAiDraft}
            disabled={aiGenerating}
            className="w-full h-10 gap-2 font-medium text-sm transition-all duration-200 shadow-md bg-accent hover:bg-accent/90 text-accent-foreground glow-accent"
          >
            {aiGenerating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 fill-current" />
            )}
            Draft & Submit AI Script
          </Button>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
