import type { Handlers, PageProps } from "$fresh/server.ts";
import Randomizer from "../islands/Randomizer.tsx";
import { Icon } from "../components/Icon.tsx";

export default function Home() {
  return (
    <div class="min-h-screen bg-app-bg">
      {/* Header */}
      <header class="border-b border-app-border bg-white">
        <div class="max-w-4xl mx-auto px-6 py-6">
          <h1 class="text-3xl font-normal text-gray-900">Movie Randomizer</h1>
        </div>
      </header>

      {/* Main Content */}
      <main class="max-w-4xl mx-auto px-6 py-12">
        {/* Introduction */}
        <article class="mb-8">
          <div class="prose prose-lg max-w-none">
            <p class="text-lg text-gray-700 leading-relaxed">
              An intelligent approach to film selection. Maintain your
              watchlist, generate random selections, and track your viewing
              progress—all while preserving your data locally.
            </p>
          </div>
        </article>

        {/* Two Column Layout */}
        <div class="grid lg:grid-cols-5 gap-12">
          {/* Main Column */}
          <div class="lg:col-span-2">
            <section>
              <div class="flex items-center mb-6 pb-3 border-b border-app-border-light">
                <Icon name="movie" class="mr-3 text-app-muted" />
                <h2 class="text-2xl font-normal text-gray-900">
                  Film Collection
                </h2>
              </div>

              <div class="bg-white border border-app-border rounded-sm shadow-card">
                <div class="p-8">
                  <div class="prose prose-sm mb-6 max-w-none">
                    <p class="text-app-muted">
                      Enter film titles below. Use line breaks or standard
                      delimiters (commas, semicolons, pipes, or bullet points).
                      Duplicate entries will be automatically removed.
                    </p>
                  </div>
                  <Randomizer mode="editor" />
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div class="lg:col-span-3">
            <section>
              <div class="flex items-center mb-6 pb-3 border-b border-app-border-light">
                <Icon name="dice" class="mr-3 text-app-muted" />
                <h2 class="text-2xl font-normal text-gray-900">
                  Selection Engine
                </h2>
              </div>

              <div class="bg-white border border-app-border rounded-sm shadow-card">
                <div class="p-8">
                  <div class="prose prose-sm mb-6 max-w-none">
                    <p class="text-app-muted">
                      Generate random film selections. Share your current state
                      via URL parameters.
                    </p>
                  </div>
                  <Randomizer mode="random" />
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
