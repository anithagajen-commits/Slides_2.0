import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Mail, Share2, Link2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function SharePresentation({ params }: { params: { id: string } }) {
  const [, navigate] = useLocation();
  const presentationId = parseInt(params.id);

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [shareLink, setShareLink] = useState("");

  const { data } = trpc.presentations.get.useQuery({ id: presentationId });
  const shareMutation = trpc.shares.create.useMutation();

  const handleEmailShare = async () => {
    if (!email) {
      toast.error("Please enter an email address");
      return;
    }

    try {
      await shareMutation.mutateAsync({
        presentationId,
        shareType: "email",
        sharedWith: email,
        message,
      });

      toast.success("Presentation shared via email!");
      setEmail("");
      setMessage("");
    } catch (error) {
      toast.error("Failed to share presentation");
    }
  };

  const handleSharePointShare = async () => {
    try {
      await shareMutation.mutateAsync({
        presentationId,
        shareType: "sharepoint",
        message: "Presentation shared from Presentation Creator",
      });

      toast.success("Presentation shared to SharePoint!");
    } catch (error) {
      toast.error("Failed to share to SharePoint. Please authenticate first.");
    }
  };

  const handleGenerateLink = async () => {
    try {
      await shareMutation.mutateAsync({
        presentationId,
        shareType: "link",
      });

      // Generate a shareable link
      const link = `${window.location.origin}/presentations/${presentationId}/view`;
      setShareLink(link);
      toast.success("Share link generated!");
    } catch (error) {
      toast.error("Failed to generate share link");
    }
  };

  if (!data?.presentation) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/presentations/${presentationId}`)}
            className="text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h1 className="text-3xl font-bold text-white">Share Presentation</h1>
        </div>

        {/* Presentation Info */}
        <Card className="bg-slate-900 border-slate-700 mb-8">
          <CardHeader>
            <CardTitle className="text-white">{data.presentation.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-400">{data.slides.length} slides</p>
          </CardContent>
        </Card>

        {/* Share Options */}
        <Tabs defaultValue="email" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-slate-800 border border-slate-700">
            <TabsTrigger value="email" className="data-[state=active]:bg-emerald-600">
              <Mail className="w-4 h-4 mr-2" />
              Email
            </TabsTrigger>
            <TabsTrigger value="sharepoint" className="data-[state=active]:bg-emerald-600">
              <Share2 className="w-4 h-4 mr-2" />
              SharePoint
            </TabsTrigger>
            <TabsTrigger value="link" className="data-[state=active]:bg-emerald-600">
              <Link2 className="w-4 h-4 mr-2" />
              Link
            </TabsTrigger>
          </TabsList>

          <div className="mt-8">
            {/* Email Tab */}
            <TabsContent value="email">
              <Card className="bg-slate-900 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Share via Email</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-slate-300">
                      Recipient Email
                    </label>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="recipient@example.com"
                      className="mt-2 bg-slate-800 border-slate-600 text-white"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-300">
                      Message (Optional)
                    </label>
                    <Textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Add a personal message..."
                      className="mt-2 bg-slate-800 border-slate-600 text-white min-h-24"
                    />
                  </div>

                  <Button
                    onClick={handleEmailShare}
                    className="w-full gap-2 bg-emerald-600 hover:bg-emerald-700"
                  >
                    <Mail className="w-4 h-4" />
                    Send Email
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* SharePoint Tab */}
            <TabsContent value="sharepoint">
              <Card className="bg-slate-900 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Share to SharePoint</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-slate-300">
                    Upload this presentation directly to your SharePoint workspace.
                  </p>

                  <Button
                    onClick={handleSharePointShare}
                    className="w-full gap-2 bg-blue-600 hover:bg-blue-700"
                  >
                    <Share2 className="w-4 h-4" />
                    Upload to SharePoint
                  </Button>

                  <p className="text-xs text-slate-400">
                    You'll be prompted to authenticate with your Microsoft account.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Link Tab */}
            <TabsContent value="link">
              <Card className="bg-slate-900 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Generate Share Link</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-slate-300">
                    Create a shareable link that anyone can use to view this presentation.
                  </p>

                  {shareLink ? (
                    <div className="space-y-2">
                      <Input
                        value={shareLink}
                        readOnly
                        className="bg-slate-800 border-slate-600 text-white"
                      />
                      <Button
                        onClick={() => {
                          navigator.clipboard.writeText(shareLink);
                          toast.success("Link copied to clipboard!");
                        }}
                        variant="outline"
                        className="w-full border-slate-600 text-slate-300 hover:bg-slate-800"
                      >
                        Copy Link
                      </Button>
                    </div>
                  ) : (
                    <Button
                      onClick={handleGenerateLink}
                      className="w-full gap-2 bg-emerald-600 hover:bg-emerald-700"
                    >
                      <Link2 className="w-4 h-4" />
                      Generate Link
                    </Button>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
