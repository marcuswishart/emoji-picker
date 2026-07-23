import {
  byCollection,
  IconDisplay,
  IconPicker,
  iconifyCollection,
  lucideCollection,
  lucideRenderer,
  type IconColor,
  type IconValue,
  type UploadedIcon,
} from "@marcuswishart/emoji-picker-react";
import { iconifyEmojiRenderer, iconifyRenderer } from "@marcuswishart/emoji-picker-react/iconify";
import { useState } from "react";

// A small Remix Icon set, rendered through Iconify — shows the picker driving a second icon library.
const remix = iconifyCollection("ri", "Remix", [
  {
    label: "Common",
    items: [
      "home-5-line",
      "user-3-line",
      "settings-3-line",
      "folder-3-line",
      "star-line",
      "heart-3-line",
      "fire-line",
      "rocket-line",
      "flashlight-line",
      "calendar-line",
      "mail-line",
      "search-line",
    ].map((name) => ({ name })),
  },
  {
    label: "Work",
    items: [
      "bar-chart-2-line",
      "pie-chart-line",
      "database-2-line",
      "cloud-line",
      "git-branch-line",
      "terminal-box-line",
      "bug-line",
      "shield-line",
      "trophy-line",
      "gift-line",
      "coins-line",
      "wallet-3-line",
    ].map((name) => ({ name })),
  },
]);

const multiRenderer = byCollection({ lucide: lucideRenderer }, iconifyRenderer);

// Draw emoji as Twemoji SVGs rather than as text, so they look the same on macOS, Windows and
// Android. Icon data is fetched from the Iconify API here; bundle `@iconify-json/twemoji` and
// `addCollection` it to go offline.
const twemojiRenderer = iconifyEmojiRenderer("twemoji");

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-card rounded-xl border p-5">
      <h2 className="mb-4 text-sm font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

export function App() {
  const [dark, setDark] = useState(false);
  document.documentElement.classList.toggle("dark", dark);

  const [value, setValue] = useState<IconValue>({
    kind: "icon",
    collection: "lucide",
    name: "rocket",
  });
  const [color, setColor] = useState<IconColor>("violet");
  const [assets, setAssets] = useState<UploadedIcon[]>([]);

  const [multiValue, setMultiValue] = useState<IconValue>({
    kind: "icon",
    collection: "ri",
    name: "fire-line",
  });
  const [multiColor, setMultiColor] = useState<IconColor>("orange");

  const [twemojiValue, setTwemojiValue] = useState<IconValue>({ kind: "emoji", emoji: "⛵" });
  const [twemojiColor, setTwemojiColor] = useState<IconColor>("sky");

  // A backend-free upload: keep the file in-memory and hand back a blob URL.
  async function onUpload(file: File): Promise<UploadedIcon> {
    const item: UploadedIcon = {
      id: `${file.name}-${assets.length}`,
      name: file.name,
      mimeType: file.type,
      key: `local:${file.name}`,
      url: URL.createObjectURL(file),
    };
    setAssets((a) => [...a, item]);
    return item;
  }

  const galleryColors: IconColor[] = ["violet", "blue", "emerald", "amber", "rose"];

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <header className="mb-10 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">emoji-picker</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Emoji · icons · custom SVG — one picker, a framework-agnostic core.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDark((d) => !d)}
          className="hover:bg-muted rounded-md border px-3 py-1.5 text-xs"
        >
          {dark ? "Light" : "Dark"}
        </button>
      </header>

      <div className="grid gap-5">
        <Card title="Try it">
          <div className="flex items-center gap-4">
            <IconPicker
              value={value}
              color={color}
              name="Growth Fund"
              colorKey="demo-1"
              size={28}
              assets={assets}
              onUpload={onUpload}
              onPick={setValue}
              onColor={setColor}
            />
            <div className="min-w-0">
              <div className="text-sm font-medium">Growth Fund</div>
              <code className="text-muted-foreground text-xs">{JSON.stringify(value)}</code>
            </div>
          </div>
        </Card>

        <Card title="Renders anywhere — chip, stamp & letter fallback">
          <div className="space-y-4">
            <Row label="Named icon">
              {galleryColors.map((c) => (
                <IconDisplay
                  key={c}
                  kind="icon"
                  iconCollection="lucide"
                  iconName="chart-line"
                  color={c}
                  size={24}
                  chip
                />
              ))}
            </Row>
            <Row label="Emoji">
              {["🚀", "🐸", "💸", "🎯", "📊"].map((e) => (
                <IconDisplay key={e} kind="emoji" emoji={e} size={24} chip colorKey={e} />
              ))}
            </Row>
            <Row label="Letter fallback">
              {["Alpha", "Beta", "Ceres", "Delta", "Echo"].map((n) => (
                <IconDisplay key={n} kind={null} name={n} colorKey={n} size={24} chip />
              ))}
            </Row>
          </div>
        </Card>

        <Card title="Any icon set — Lucide + Remix (via Iconify)">
          <div className="flex items-center gap-4">
            <IconPicker
              value={multiValue}
              color={multiColor}
              name="Ops"
              colorKey="demo-2"
              size={28}
              collections={[lucideCollection, remix]}
              renderIcon={multiRenderer}
              onPick={setMultiValue}
              onColor={setMultiColor}
            />
            <div className="min-w-0">
              <div className="text-sm font-medium">Ops</div>
              <code className="text-muted-foreground text-xs">{JSON.stringify(multiValue)}</code>
            </div>
          </div>
        </Card>

        <Card title="Same emoji everywhere — Twemoji via Iconify">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <IconPicker
                value={twemojiValue}
                color={twemojiColor}
                name="Sailing Club"
                colorKey="demo-3"
                size={28}
                renderEmoji={twemojiRenderer}
                onPick={setTwemojiValue}
                onColor={setTwemojiColor}
              />
              <div className="min-w-0">
                <div className="text-sm font-medium">Sailing Club</div>
                <code className="text-muted-foreground text-xs">
                  {JSON.stringify(twemojiValue)}
                </code>
              </div>
            </div>
            <Row label="Platform font">
              {["🚀", "🐸", "💸", "🎯", "📊"].map((e) => (
                <IconDisplay key={e} kind="emoji" emoji={e} size={24} chip colorKey={e} />
              ))}
            </Row>
            <Row label="Twemoji">
              {["🚀", "🐸", "💸", "🎯", "📊"].map((e) => (
                <IconDisplay
                  key={e}
                  kind="emoji"
                  emoji={e}
                  size={24}
                  chip
                  colorKey={e}
                  renderEmoji={twemojiRenderer}
                />
              ))}
            </Row>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4">
      <div className="text-muted-foreground w-28 shrink-0 text-xs">{label}</div>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}
