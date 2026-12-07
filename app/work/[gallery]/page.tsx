import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

const galleries: Record<string, string[]> = {
  "image00007": [
    "/images/work/image00007.jpeg",
    "/images/galleries/image00007/IMG_5055.jpeg",
    "/images/galleries/image00007/IMG_5069.jpeg",
  ],

  "image00017": [
    "/images/work/image00017.jpeg",
    "/images/galleries/image00017/image00020.jpeg",
    "/images/galleries/image00017/image00021.jpeg",
    "/images/galleries/image00017/IMG_9246.JPEG",
  ],

  "image00019": [
    "/images/work/image00019.jpeg",
    "/images/galleries/image00019/IMG_9843.JPEG",
    "/images/galleries/image00019/IMG_9853.JPEG",
    "/images/galleries/image00019/IMG_9873.JPEG",
    "/images/galleries/image00019/IMG_9874.JPEG",
    "/images/galleries/image00019/IMG_9879.JPEG",
    "/images/galleries/image00019/IMG_9924.JPEG",
  ],

  "image00001": [
    "/images/work/image00001.jpeg",
    "/images/galleries/image00001/image00025.jpeg",
  ],

  "image00010": [
    "/images/work/image00010.jpeg",
    "/images/galleries/image00010/IMG_6592.JPEG",
    "/images/galleries/image00010/IMG_6594.JPEG",
    "/images/galleries/image00010/IMG_6595.JPEG",
    "/images/galleries/image00010/IMG_6607.JPEG",
    "/images/galleries/image00010/IMG_6608.JPEG",
    "/images/galleries/image00010/IMG_6621.JPEG",
    "/images/galleries/image00010/image00002.jpeg",
    "/images/galleries/image00010/image00003.jpeg",
    "/images/galleries/image00010/image00004.jpeg",
    "/images/galleries/image00010/image00005.jpeg",
    "/images/galleries/image00010/image00007.jpeg",
    "/images/galleries/image00010/image00008.jpeg",
    "/images/galleries/image00010/image00009.jpeg",
    "/images/galleries/image00010/image00010.jpeg",
  ],

  "image00021": [
    "/images/work/image00021.jpeg",
    "/images/galleries/image00021/image00013.jpeg",
    "/images/galleries/image00021/image00014.jpeg",
    "/images/galleries/image00021/image00015.jpeg",
    "/images/galleries/image00021/image00016.jpeg",
    "/images/galleries/image00021/image00017%202.jpeg",
  ],

  "image00034": [
    "/images/work/image00034.jpeg",
    "/images/galleries/image00034/image00006.jpeg",
    "/images/galleries/image00034/image00061.jpeg",
    "/images/galleries/image00034/image00063.jpeg",
    "/images/galleries/image00034/image00064.jpeg",
  ],

  "image00015": [
    "/images/work/image00015.jpeg",
    "/images/galleries/image00015/IMG_8931.JPG",
    "/images/galleries/image00015/IMG_8939.JPEG",
    "/images/galleries/image00015/IMG_8940.JPEG",
    "/images/galleries/image00015/IMG_8948.JPEG",
  ],

  "image00031": [
    "/images/work/image00031.jpeg",
    "/images/galleries/image00031/image00055.jpeg",
    "/images/galleries/image00031/image00056.jpeg",
    "/images/galleries/image00031/image00057.jpeg",
    "/images/galleries/image00031/image00058.jpeg",
    "/images/galleries/image00031/image00059.jpeg",
    "/images/galleries/image00031/image00060.jpeg",
  ],

  "image00027": [
    "/images/work/image00027.jpeg",
    "/images/galleries/image00027/image00026.jpeg",
    "/images/galleries/image00027/image00042.jpeg",
    "/images/galleries/image00027/image00043.jpeg",
    "/images/galleries/image00027/image00045.jpeg",
    "/images/galleries/image00027/image00046.jpeg",
    "/images/galleries/image00027/DFFB7A0B-54A6-4B26-BD90-9DC5F5CB025E.jpeg",
    "/images/galleries/image00027/IMG_3244.JPEG",
  ],

  "image00008": [
    "/images/work/image00008.jpeg",
    "/images/galleries/image00008/IMG_5038.JPEG",
    "/images/galleries/image00008/IMG_5049.JPEG",
    "/images/galleries/image00008/IMG_5064.JPEG",
    "/images/galleries/image00008/IMG_5068.JPEG",
    "/images/galleries/image00008/IMG_5077.JPEG",
    "/images/galleries/image00008/IMG_5078.JPEG",
    "/images/galleries/image00008/IMG_5080.JPEG",
    "/images/galleries/image00008/IMG_5083.JPEG",
    "/images/galleries/image00008/IMG_5103.JPEG",
  ],

  "image00023": [
    "/images/work/image00023.jpeg",
    "/images/galleries/image00023/image00018.jpeg",
    "/images/galleries/image00023/image00019-2.jpeg",
    "/images/galleries/image00023/image00019.jpeg",
    "/images/galleries/image00023/image00020.jpeg",
    "/images/galleries/image00023/image00022.jpeg",
    "/images/galleries/image00023/image00023.jpeg",
    "/images/galleries/image00023/image00025.jpeg",
    "/images/galleries/image00023/image00026.jpeg",
  ],

  "image00030": [
    "/images/work/image00030.jpeg",
    "/images/galleries/image00030/image00048.jpeg",
    "/images/galleries/image00030/image00049.jpeg",
    "/images/galleries/image00030/image00050.jpeg",
    "/images/galleries/image00030/image00051.jpeg",
    "/images/galleries/image00030/image00028.jpeg",
    "/images/galleries/image00030/image00033.jpeg",
    "/images/galleries/image00030/IMG_3404.JPEG",
  ],

  "image00037": [
    "/images/work/image00037.jpeg",
    "/images/galleries/image00037/image00071.jpeg",
    "/images/galleries/image00037/image00069.jpeg",
  ],

  "image00040": [
    "/images/work/image00040.jpeg",
    "/images/galleries/image00040/image00072.jpeg",
    "/images/galleries/image00040/image00073.jpeg",
  ],
};

export function generateStaticParams() {
  return Object.keys(galleries).map((gallery) => ({ gallery }));
}

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ gallery: string }>;
}) {
  const { gallery } = await params;
  const images = galleries[gallery];

  if (!images) notFound();

  return (
    <main className="min-h-screen bg-white text-black p-8">
      <Link href="/#work" className="text-sm uppercase">
        ← Back to Work
      </Link>

      <h1 className="text-8xl font-bold mt-10 mb-10">
        *
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {images.map((image) => (
          <div key={image} className="relative aspect-[3/4]">
            <Image
              src={image}
              alt="casadrew* photography"
              fill
              sizes="(max-width: 767px) 100vw, 33vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>
    </main>
  );
}