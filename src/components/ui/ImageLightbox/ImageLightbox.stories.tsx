import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { DownloadIcon, XIcon } from "@/components/icons.v2";
import { Button } from "../Button";
import { IconButton } from "../IconButton";
import { ImageLightbox } from "./ImageLightbox";

const SAMPLE_IMAGE =
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1600&h=1200&fit=crop";

const SAMPLE_VIDEO =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

const PORTRAIT_IMAGE =
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900&h=1600&fit=crop";

const meta: Meta<typeof ImageLightbox> = {
  title: "Exibição de Dados/ImageLightbox",
  component: ImageLightbox,
  parameters: {
    jest: "ImageLightbox.test.tsx",
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    src: {
      control: "text",
      description: "Image source URL",
    },
    alt: {
      control: "text",
      description: "Alt text for the image",
    },
    maxZoom: {
      control: "number",
      description: "Maximum zoom level",
    },
  },
};

export default meta;
type Story = StoryObj<typeof ImageLightbox>;

function LightboxDemo({ src, alt }: { src: string; alt: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Abrir imagem</Button>
      <ImageLightbox alt={alt} onOpenChange={setOpen} open={open} src={src} />
    </>
  );
}

export const Default: Story = {
  render: () => <LightboxDemo alt="Casa com jardim" src={SAMPLE_IMAGE} />,
};

export const PortraitImage: Story = {
  render: () => <LightboxDemo alt="Sala de estar" src={PORTRAIT_IMAGE} />,
};

function CustomizedDemo() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Abrir imagem</Button>
      <ImageLightbox
        alt="Casa com jardim"
        closeButton={
          <IconButton aria-label="Fechar" variant="default">
            <XIcon className="size-5" />
          </IconButton>
        }
        onOpenChange={setOpen}
        open={open}
        overlayClassName="bg-purple-900/70"
        src={SAMPLE_IMAGE}
      />
    </>
  );
}

export const CustomOverlayAndCloseButton: Story = {
  render: () => <CustomizedDemo />,
};

const GALLERY = [SAMPLE_IMAGE, PORTRAIT_IMAGE];

function GalleryDemo() {
  const [index, setIndex] = useState<number | null>(null);
  const image = index === null ? null : GALLERY[index];

  return (
    <>
      <Button onClick={() => setIndex(0)}>Abrir galeria</Button>
      {image && index !== null && (
        <ImageLightbox
          actions={
            <IconButton
              aria-label="Baixar"
              className="bg-black/40 text-white hover:bg-black/60"
              shape="circular"
              variant="ghost"
            >
              <DownloadIcon className="size-5" />
            </IconButton>
          }
          alt={`Imagem ${index + 1} de ${GALLERY.length}`}
          onNext={
            index < GALLERY.length - 1 ? () => setIndex(index + 1) : undefined
          }
          onOpenChange={(open) => setIndex(open ? index : null)}
          onPrevious={index > 0 ? () => setIndex(index - 1) : undefined}
          open
          src={image}
        />
      )}
    </>
  );
}

/** Navegação entre imagens e um botão de download ao lado do fechar. */
export const GalleryWithNavigation: Story = {
  render: () => <GalleryDemo />,
};

function VideoDemo() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Abrir vídeo</Button>
      <ImageLightbox
        alt="Vídeo do imóvel"
        kind="video"
        onOpenChange={setOpen}
        open={open}
        src={SAMPLE_VIDEO}
      />
    </>
  );
}

/** Um vídeo ocupa a mesma tela cheia da imagem, com os controles do navegador. */
export const Video: Story = {
  render: () => <VideoDemo />,
};
