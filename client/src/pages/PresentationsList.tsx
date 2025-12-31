import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Plus, Loader2, Trash2, Download, Share2 } from "lucide-react";
import { toast } from "sonner";

export default function PresentationsList() {
  const [, navigate] = useLocation();
  const { data: presentations, isLoading } = trpc.presentations.list.useQuery();
  const deleteMutation = trpc.presentations.delete.useMutation();

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this presentation?")) return;

    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Presentation deleted");
    } catch (error) {
      toast.error("Failed to delete presentation");
    }
  };

  const handleEdit = (id: number) => {
    navigate(`/presentations/${id}`);
  };

  const handleShare = (id: number) => {
    navigate(`/presentations/${id}/share`);
  };

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">My Presentations</h1>
            <p className="text-slate-400 mt-2">Create and manage your presentations</p>
          </div>
          <Button
            onClick={() => navigate("/create")}
            className="gap-2 bg-emerald-600 hover:bg-emerald-700"
          >
            <Plus className="w-4 h-4" />
            New Presentation
          </Button>
        </div>

        {/* Presentations Grid */}
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
          </div>
        ) : presentations && presentations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {presentations.map((presentation) => (
              <Card
                key={presentation.id}
                className="bg-slate-900 border-slate-700 hover:border-emerald-600 transition-colors cursor-pointer"
                onClick={() => handleEdit(presentation.id)} style={{borderColor: '#12f3ef'}}
              >
                <CardHeader>
                  <CardTitle className="text-white truncate">
                    {presentation.title}
                  </CardTitle>
                  <CardDescription className="text-slate-400">
                    {presentation.slideCount || 0} slides
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <p className="text-sm text-slate-300">
                      {presentation.description || "No description"}
                    </p>

                    <div className="flex gap-2 pt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(presentation.id);
                        }}
                        className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800"
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleShare(presentation.id);
                        }}
                        className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800"
                      >
                        <Share2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(presentation.id);
                        }}
                        className="flex-1 border-red-600 text-red-400 hover:bg-red-900/20"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="text-xs text-slate-500 pt-2">
                      Created {new Date(presentation.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="text-slate-400 mb-4">
              <Plus className="w-12 h-12 mx-auto opacity-50" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              No presentations yet
            </h3>
            <p className="text-slate-400 mb-6">
              Create your first presentation to get started
            </p>
            <Button
              onClick={() => navigate("/create")}
              className="gap-2 bg-emerald-600 hover:bg-emerald-700"
            >
              <Plus className="w-4 h-4" />
              Create Presentation
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
