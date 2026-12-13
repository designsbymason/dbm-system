// The code shown under each story's "Show code" button on ImageViewer's Docs page.
//
// Hand-written rather than lifted from the story source: a story's own source is the story object plus demo-only
// wiring (the stage that keeps an open viewer inside its Docs frame, the `container` it is given, the sample images),
// which can't be pasted anywhere. Each snippet here is the smallest real usage of what its story shows — only exports
// of the package, no demo scaffolding — and `storySnippets.test.ts` checks that stays true. See
// `07-storybook-and-documentation-standards.md` §4.2.

const images = `  images={[
    { src: "/photos/harbour.jpg", alt: "Boats in the harbour at dawn" },
    { src: "/photos/market.jpg", alt: "A fruit stall at the market" },
    { src: "/photos/hills.jpg", alt: "Green hills under a low cloud" },
  ]}`;

const captioned = `  images={[
    { src: "/photos/harbour.jpg", alt: "Boats in the harbour at dawn", caption: "Harbour, 6:10 am" },
    { src: "/photos/market.jpg", alt: "A fruit stall at the market", caption: "Saturday market" },
    { src: "/photos/hills.jpg", alt: "Green hills under a low cloud", caption: "The ridge walk" },
  ]}`;

const viewer = (attributes: string, list = images) =>
  `<ImageViewer
  trigger={<Button>View photos</Button>}${attributes ? `\n${attributes}` : ""}
${list}
/>`;

export const imageViewerSnippets = {
  basic: viewer(""),

  thumbnails: `{/* A strip of thumbnails under the image. Give each image a small \`thumbnail\` when the list is long. */}
${viewer("  thumbnails", `  images={[
    { src: "/photos/harbour.jpg", thumbnail: "/photos/harbour-small.jpg", alt: "Boats in the harbour at dawn" },
    { src: "/photos/market.jpg", thumbnail: "/photos/market-small.jpg", alt: "A fruit stall at the market" },
    { src: "/photos/hills.jpg", thumbnail: "/photos/hills-small.jpg", alt: "Green hills under a low cloud" },
  ]}`)}`,

  captions: `{/* A caption is any content, shown under its image and used as the viewer's description. */}
<ImageViewer
  trigger={<Button>View photos</Button>}
  images={[
    { src: "/photos/harbour.jpg", alt: "Boats in the harbour at dawn", caption: <>Harbour, <em>6:10 am</em></> },
    { src: "/photos/market.jpg", alt: "A fruit stall at the market", caption: "Saturday market" },
    { src: "/photos/hills.jpg", alt: "Green hills under a low cloud", caption: "The ridge walk" },
  ]}
/>`,

  singleImage: `{/* With one image there are no arrows, counter or thumbnails; zoom, pan and rotate remain. */}
<ImageViewer
  trigger={<Button>View photo</Button>}
  images={[{ src: "/photos/harbour.jpg", alt: "Boats in the harbour at dawn" }]}
/>`,

  controlled: `{/* const [open, setOpen] = useState(false);
    const [index, setIndex] = useState(0); */}
<>
  <Button onClick={() => setOpen(true)}>View photos</Button>
  <ImageViewer
    open={open}
    onOpenChange={setOpen}
    value={index}
    onValueChange={setIndex}
${images}
  />
</>`,

  loop: `{/* loop: the arrows and keys go on from the last image to the first, and back. */}
${viewer("  loop")}`,

  controlsHidden: `{/* controls="hidden" leaves only the close button; the keys and gestures still work. */}
${viewer('  controls="hidden"\n  rotatable={false}')}`,

  actions: `{/* Content of your own in the toolbar. ImageViewerButton is drawn for the dark stage in every theme (give it an
    icon for a round button, or text); useImageViewerController() inside it says which image is in view.
    copyName: a function of your own. */}
<ImageViewer
  trigger={<Button>View photos</Button>}
  actions={<ImageViewerButton label="Copy name" onClick={copyName}>Copy name</ImageViewerButton>}
${images}
/>`,

  tapToHide: `{/* A tap on the image hides the controls, counter, caption and thumbnails; a key other than Escape shows them. */}
${viewer("  tapToToggleControls")}`,

  compact: `{/* Below a width of its own (compactBelow, "sm" by default) the controls float over a picture that fills the
    viewer: the counter, slideshow and close above, zoom, turn and full screen below, and the rest behind a "more" button.
    A viewer drawn in a narrow box is compact too. Give nothing in actions an id: it is drawn once for each layout. */}
<ImageViewer
  trigger={<Button>View photos</Button>}
  flippable
  autoPlay
  thumbnails
  actions={<ImageViewerButton label="Copy name">Copy name</ImageViewerButton>}
${images}
/>`,

  flip: `{/* flippable adds a flip button (h and v from the keyboard); rotate has a button each way (r and Shift+R). */}
${viewer("  flippable")}`,

  slideshow: `{/* autoPlay: true, or { interval } in milliseconds. A pause button is always drawn while it is on. */}
${viewer("  autoPlay={{ interval: 3000 }}\n  loop")}`,

  history: `{/* The browser's Back button closes the viewer instead of leaving the page. */}
${viewer("  closeOnHistoryBack")}`,

  inline: `{/* Drawn in the page, in the box you give it: no scrim, close button or focus trap. Give it a height and a name. */}
<div style={{ blockSize: "28rem" }}>
  <ImageViewer
    inline
    aria-label="Photos"
    thumbnails
${images}
  />
</div>`,

  many: `{/* A long set draws only the thumbnails in view and a few either side.
    photos: your list of { src, thumbnail, alt }, which can be hundreds long. */}
<div style={{ blockSize: "28rem" }}>
  <ImageViewer inline aria-label="Photos" thumbnails images={photos} />
</div>`,

  origin: `{/* const viewer = useRef<ImageViewerController>(null);
    const cells = useRef<Array<HTMLElement | null>>([]); — each thumbnail of yours stores itself in cells.current[index]
    and opens the viewer at its image with viewer.current?.open(index). The first image eases in from it. */}
<ImageViewer controllerRef={viewer} getOrigin={(index) => cells.current[index]}
${images}
/>`,

  loadFailure: `{/* An image that cannot be loaded shows a message and a "Try again" button in its place; the others still open.
    onImageError tells your page, with the image and its index. */}
<ImageViewer
  trigger={<Button>View photos</Button>}
  onImageError={(image, index) => report("could not load", image.src, index)}
  images={[
    { src: "/photos/missing.jpg", alt: "A picture that cannot be loaded", caption: "This one fails to load" },
    { src: "/photos/market.jpg", alt: "A fruit stall at the market" },
  ]}
/>`,

  rightToLeft: `{/* dir mirrors the arrows and the arrow keys; left out it follows the nearest DirectionProvider; it is never read from the page. */}
${viewer('  dir="rtl"')}`,

  labels: `{/* Every word the viewer supplies is a label. A label that takes numbers is a function of plain numbers. */}
${viewer(`  labels={{
    close: "Fermer",
    previous: "Image précédente",
    next: "Image suivante",
    position: (n, total) => \`\${n} sur \${total}\`,
  }}`)}`,
} as const;

/** The Playground's live controls, as far as the snippet cares. */
export interface ImageViewerPlaygroundSnippetArgs {
  loop?: boolean;
  minZoom?: number;
  maxZoom?: number;
  zoomStep?: number;
  doubleClickZoom?: boolean;
  rotatable?: boolean;
  flippable?: boolean;
  fullscreenButton?: boolean;
  tapToToggleControls?: boolean | "auto";
  compactBelow?: "sm" | "md" | "lg" | "never";
  closeOnHistoryBack?: boolean;
  autoPlay?: boolean | { interval?: number };
  thumbnails?: boolean;
  showCounter?: boolean | "auto";
  showCaptions?: boolean;
  controls?: "auto" | "hidden";
  swipeToDismiss?: boolean;
  closeOnOutsideClick?: boolean;
  closeOnEscape?: boolean;
  scrimOpacity?: number;
  scrimBlur?: boolean;
  dir?: "ltr" | "rtl";
}

/**
 * The Playground's snippet, built from its current controls: only the props that differ from their defaults, around a
 * small real viewer.
 */
export function imageViewerPlaygroundSnippet(args: ImageViewerPlaygroundSnippetArgs): string {
  const attributes: string[] = [];
  if (args.loop) attributes.push("loop");
  if (args.minZoom !== undefined && args.minZoom !== 1) attributes.push(`minZoom={${args.minZoom}}`);
  if (args.maxZoom !== undefined && args.maxZoom !== 4) attributes.push(`maxZoom={${args.maxZoom}}`);
  if (args.zoomStep !== undefined && args.zoomStep !== 1.5) attributes.push(`zoomStep={${args.zoomStep}}`);
  if (args.doubleClickZoom === false) attributes.push("doubleClickZoom={false}");
  if (args.rotatable === false) attributes.push("rotatable={false}");
  if (args.flippable) attributes.push("flippable");
  if (args.fullscreenButton === false) attributes.push("fullscreenButton={false}");
  if (args.tapToToggleControls === true) attributes.push("tapToToggleControls");
  if (args.tapToToggleControls === false) attributes.push("tapToToggleControls={false}");
  if (args.compactBelow && args.compactBelow !== "sm") attributes.push(`compactBelow="${args.compactBelow}"`);
  if (args.closeOnHistoryBack) attributes.push("closeOnHistoryBack");
  if (args.autoPlay === true) attributes.push("autoPlay");
  else if (typeof args.autoPlay === "object" && args.autoPlay.interval !== undefined) attributes.push(`autoPlay={{ interval: ${args.autoPlay.interval} }}`);
  if (args.thumbnails) attributes.push("thumbnails");
  if (args.showCounter === true) attributes.push("showCounter");
  if (args.showCounter === false) attributes.push("showCounter={false}");
  if (args.showCaptions === false) attributes.push("showCaptions={false}");
  if (args.controls && args.controls !== "auto") attributes.push(`controls="${args.controls}"`);
  if (args.swipeToDismiss === false) attributes.push("swipeToDismiss={false}");
  if (args.closeOnOutsideClick === false) attributes.push("closeOnOutsideClick={false}");
  if (args.closeOnEscape === false) attributes.push("closeOnEscape={false}");
  if (args.scrimOpacity !== undefined && args.scrimOpacity !== 90) attributes.push(`scrimOpacity={${args.scrimOpacity}}`);
  if (args.scrimBlur) attributes.push("scrimBlur");
  if (args.dir && args.dir !== "ltr") attributes.push(`dir="${args.dir}"`);
  return viewer(attributes.map((attribute) => `  ${attribute}`).join("\n"), captioned);
}
