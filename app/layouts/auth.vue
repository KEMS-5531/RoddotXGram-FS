<template>
  <div class="grid min-h-screen lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
    <div class="relative hidden flex-col justify-between border-r-2 border-primary bg-neutral px-10 py-10 text-neutral-content lg:flex">
      <div class="flex items-center justify-between">
        <AppLogo tone="neutral" />
        <NuxtLink to="/" class="mono inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.15em] text-neutral-content/60 transition-colors hover:text-neutral-content">
          <AppIcon name="arrow-left" :size="13" />
          Accueil
        </NuxtLink>
      </div>

      <div class="max-w-md">
        <p class="mono flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-neutral-content/50">
          <span class="inline-block h-0.5 w-2 bg-accent" aria-hidden="true" />
          Carnet d’études généraliste · Roddotxgram
        </p>
        <p class="display mt-5 text-4xl leading-[1.12] text-neutral-content">
          On retient mieux ce que l’on a
          <span class="display-italic text-accent">essayé</span>
          de retrouver.
        </p>
        <p class="mt-5 max-w-sm text-sm leading-relaxed text-neutral-content/60">
          Tous les sujets, avec une orientation vers l’informatique et le numérique : des leçons avec leurs chapitres,
          leur feuille de route, leur documentation, leurs vidéos et leurs fiches. Plus une communauté pour ne pas
          réviser seul.
        </p>
      </div>

      <div class="mono grid grid-cols-3 gap-3 border-t border-neutral-content/20 pt-5 text-[10px] uppercase tracking-[0.15em] text-neutral-content/45">
        <span><span class="text-accent">01</span> — Lire</span>
        <span><span class="text-accent">02</span> — Faire</span>
        <span><span class="text-accent">03</span> — Revenir</span>
      </div>
    </div>

    <div class="flex min-h-screen flex-col px-5 py-6 sm:px-10 sm:py-8">
      <div class="flex items-center justify-between lg:hidden">
        <AppLogo />
        <div class="flex items-center gap-1">
          <ThemeSwitcher />
          <NuxtLink to="/" class="p-1.5 text-base-content/60 hover:text-base-content" aria-label="Accueil">
            <AppIcon name="arrow-left" :size="18" />
          </NuxtLink>
        </div>
      </div>
      <div class="hidden justify-end lg:flex">
        <ThemeSwitcher />
      </div>

      <main class="flex flex-1 items-center justify-center py-10">
        <slot />
      </main>

      <p class="mono text-center text-[10px] uppercase tracking-[0.15em] text-base-content/35">
        Roddotxgram — apprendre ensemble, à son rythme
      </p>
    </div>
  </div>
</template>
