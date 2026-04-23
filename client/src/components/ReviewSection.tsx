import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import StarRating from "@/components/StarRating";
import { trpc } from "@/lib/trpc";
import { MessageSquare, CheckCircle2, Loader2, User } from "lucide-react";
import { toast } from "sonner";

interface ReviewSectionProps {
  showId: number;
  showTitle: string;
}

export default function ReviewSection({ showId, showTitle }: ReviewSectionProps) {
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    reviewerName: "",
    schoolName: "",
    reviewerEmail: "",
    rating: 0,
    title: "",
    body: "",
  });

  const { data: reviewData, isLoading } = trpc.reviews.getByShow.useQuery({ showId });
  const utils = trpc.useUtils();

  const submitReview = trpc.reviews.submit.useMutation({
    onSuccess: () => {
      setReviewSubmitted(true);
      utils.reviews.getByShow.invalidate({ showId });
      toast.success("Thank you for your review!");
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.rating === 0) {
      toast.error("Please select a star rating");
      return;
    }
    submitReview.mutate({
      showId,
      reviewerName: formData.reviewerName,
      schoolName: formData.schoolName,
      reviewerEmail: formData.reviewerEmail || undefined,
      rating: formData.rating,
      title: formData.title || undefined,
      body: formData.body || undefined,
    });
  };

  const resetForm = () => {
    setFormData({ reviewerName: "", schoolName: "", reviewerEmail: "", rating: 0, title: "", body: "" });
    setReviewSubmitted(false);
    setShowReviewForm(false);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Reviews
            {reviewData && reviewData.reviewCount > 0 && (
              <span className="text-muted-foreground font-normal text-base ml-1">
                ({reviewData.reviewCount})
              </span>
            )}
          </CardTitle>
          <Button variant="outline" size="sm" onClick={() => setShowReviewForm(true)}>
            Write a Review
          </Button>
        </div>
        {reviewData && reviewData.reviewCount > 0 && (
          <div className="flex items-center gap-3 pt-2">
            <StarRating rating={reviewData.averageRating} size="md" showValue />
            <span className="text-sm text-muted-foreground">
              Based on {reviewData.reviewCount} review{reviewData.reviewCount !== 1 ? "s" : ""}
            </span>
          </div>
        )}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : reviewData && reviewData.reviews.length > 0 ? (
          <div className="space-y-4">
            {reviewData.reviews.map((review) => (
              <div key={review.id} className="border-b last:border-0 pb-4 last:pb-0">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{review.reviewerName}</p>
                      <p className="text-xs text-muted-foreground">{review.schoolName}</p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <StarRating rating={review.rating} size="sm" />
                {review.title && (
                  <p className="font-medium mt-2">{review.title}</p>
                )}
                {review.body && (
                  <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{review.body}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <MessageSquare className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground text-sm mb-3">No reviews yet. Be the first to share your experience!</p>
            <Button variant="outline" size="sm" onClick={() => setShowReviewForm(true)}>
              Write the First Review
            </Button>
          </div>
        )}
      </CardContent>

      {/* Review Submission Dialog */}
      <Dialog open={showReviewForm} onOpenChange={(open) => { if (!open) resetForm(); else setShowReviewForm(true); }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          {reviewSubmitted ? (
            <div className="text-center py-8">
              <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Review Submitted!</h3>
              <p className="text-muted-foreground mb-4">
                Thank you for your feedback. Your review will be visible after moderation.
              </p>
              <Button onClick={resetForm}>Close</Button>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Review "{showTitle}"</DialogTitle>
                <DialogDescription>
                  Share your experience with this show to help other schools make informed decisions.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                <div>
                  <Label className="mb-2 block">Your Rating *</Label>
                  <StarRating
                    rating={formData.rating}
                    size="lg"
                    interactive
                    onChange={(r) => setFormData(d => ({ ...d, rating: r }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="reviewerName">Your Name *</Label>
                    <Input
                      id="reviewerName"
                      required
                      value={formData.reviewerName}
                      onChange={e => setFormData(d => ({ ...d, reviewerName: e.target.value }))}
                      placeholder="Jane Smith"
                    />
                  </div>
                  <div>
                    <Label htmlFor="reviewSchoolName">School Name *</Label>
                    <Input
                      id="reviewSchoolName"
                      required
                      value={formData.schoolName}
                      onChange={e => setFormData(d => ({ ...d, schoolName: e.target.value }))}
                      placeholder="Lincoln Elementary"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="reviewerEmail">Email (optional)</Label>
                  <Input
                    id="reviewerEmail"
                    type="email"
                    value={formData.reviewerEmail}
                    onChange={e => setFormData(d => ({ ...d, reviewerEmail: e.target.value }))}
                    placeholder="jane@school.edu"
                  />
                </div>
                <div>
                  <Label htmlFor="reviewTitle">Review Title</Label>
                  <Input
                    id="reviewTitle"
                    value={formData.title}
                    onChange={e => setFormData(d => ({ ...d, title: e.target.value }))}
                    placeholder="Great show for our students!"
                  />
                </div>
                <div>
                  <Label htmlFor="reviewBody">Your Review</Label>
                  <Textarea
                    id="reviewBody"
                    rows={4}
                    value={formData.body}
                    onChange={e => setFormData(d => ({ ...d, body: e.target.value }))}
                    placeholder="Tell other schools about your experience with this show..."
                  />
                </div>
                <Button type="submit" className="w-full" size="lg" disabled={submitReview.isPending}>
                  {submitReview.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Submit Review
                </Button>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
