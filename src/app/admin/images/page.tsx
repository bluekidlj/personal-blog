import { listImages } from "@/lib/images";
import { ImageUploader } from "@/components/admin/image-uploader";
import { ImageGrid } from "@/components/admin/image-grid";

export default async function ImagesPage() {
  const images = await listImages();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Images</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Upload images and copy their URLs into posts.
        </p>
      </div>
      <ImageUploader />
      <ImageGrid images={images} />
    </div>
  );
}
