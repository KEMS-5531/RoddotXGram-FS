<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue: string
    placeholder?: string
    minHeight?: string
  }>(),
  { placeholder: 'Écrivez ici…', minHeight: '320px' }
)

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const toast = useToast()
const el = ref<HTMLDivElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const focused = ref(false)
const uploadingFile = ref(false)
let savedRange: Range | null = null

function syncFromProp(value: string) {
  if (!el.value) return
  if (el.value.innerHTML !== value) el.value.innerHTML = value
}

onMounted(() => {
  syncFromProp(props.modelValue || '')
  try {
    document.execCommand('defaultParagraphSeparator', false, 'p')
  } catch {
    // navigateur sans prise en charge : les blocs par défaut restent acceptés
  }
})
watch(
  () => props.modelValue,
  (value) => {
    if (focused.value) return
    syncFromProp(value || '')
  }
)

function onInput() {
  if (!el.value) return
  emit('update:modelValue', el.value.innerHTML)
}

function saveSelection() {
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0 || !el.value) return
  const range = selection.getRangeAt(0)
  if (el.value.contains(range.commonAncestorContainer)) savedRange = range.cloneRange()
}

function restoreSelection() {
  el.value?.focus()
  const selection = window.getSelection()
  if (!selection || !savedRange) return
  selection.removeAllRanges()
  selection.addRange(savedRange)
}

function exec(command: string, value?: string) {
  el.value?.focus()
  document.execCommand(command, false, value)
  onInput()
}

function formatBlock(tag: 'p' | 'h2' | 'h3' | 'blockquote') {
  saveSelection()
  restoreSelection()
  exec('formatBlock', `<${tag}>`)
}

function addLink() {
  saveSelection()
  const selection = window.getSelection()
  const selectedText = selection && !selection.isCollapsed ? selection.toString() : ''
  const url = window.prompt('Adresse du lien (https://… ou /chemin)', 'https://')
  if (!url) return
  const clean = url.trim()
  if (!/^(https?:\/\/|\/|mailto:)/i.test(clean)) {
    window.alert('Lien invalide : utilisez https://… ou un chemin commençant par /.')
    return
  }
  restoreSelection()
  if (selectedText) {
    document.execCommand('createLink', false, clean)
  } else {
    const label = window.prompt('Texte à afficher', clean) || clean
    const safeLabel = label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    const safeUrl = clean.replace(/"/g, '&quot;')
    document.execCommand('insertHTML', false, `<a href="${safeUrl}">${safeLabel}</a>&nbsp;`)
  }
  onInput()
}

function addDownloadButton() {
  saveSelection()
  const selection = window.getSelection()
  const fallbackLabel = selection && !selection.isCollapsed ? selection.toString() : 'Télécharger la fiche'
  const url = window.prompt('Adresse du fichier à télécharger (https://… ou /…)', 'https://')
  if (!url) return
  const clean = url.trim()
  if (!/^(https?:\/\/|\/)/i.test(clean)) {
    window.alert('Adresse invalide : utilisez https://… ou un chemin commençant par /.')
    return
  }
  const label = window.prompt('Texte du bouton', fallbackLabel) || fallbackLabel
  const safeLabel = label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const safeUrl = clean.replace(/"/g, '&quot;')
  restoreSelection()
  document.execCommand(
    'insertHTML',
    false,
    `<a href="${safeUrl}" class="dl-btn" download>${safeLabel}</a>&nbsp;`
  )
  onInput()
}

function onPaste(event: ClipboardEvent) {
  event.preventDefault()
  const text = event.clipboardData?.getData('text/plain') ?? ''
  document.execCommand('insertText', false, text)
  onInput()
}

function pickDownloadFile() {
  saveSelection()
  fileInput.value?.click()
}

async function onDownloadFileSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || uploadingFile.value) return
  uploadingFile.value = true
  try {
    const form = new FormData()
    form.append('file', file)
    const res = await $fetch<{ url: string; name: string }>('/api/storage/upload', {
      method: 'POST',
      body: form
    })
    restoreSelection()
    const label = file.name.replace(/\.[^.]+$/, '') || file.name
    const safeLabel = label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    const safeUrl = res.url.replace(/"/g, '&quot;')
    document.execCommand(
      'insertHTML',
      false,
      `<a href="${safeUrl}" class="dl-btn" download>${safeLabel}</a>&nbsp;`
    )
    onInput()
    toast.success('Fichier importé dans Supabase Storage.')
  } catch (error) {
    toast.error(apiErrorText(error, 'Import du fichier impossible.'))
  } finally {
    uploadingFile.value = false
  }
}

defineExpose({ focus: () => el.value?.focus() })
</script>

<template>
  <div class="rich-shell" :class="{ 'is-focused': focused }">
    <div class="rich-toolbar" role="toolbar" aria-label="Mise en forme du texte">
      <button type="button" title="Gras" @mousedown.prevent @click="exec('bold')"><strong>G</strong></button>
      <button type="button" title="Italique" @mousedown.prevent @click="exec('italic')"><em>I</em></button>
      <button type="button" title="Souligné" @mousedown.prevent @click="exec('underline')"><u>S</u></button>
      <button type="button" title="Barré" @mousedown.prevent @click="exec('strikeThrough')"><s>B</s></button>
      <span class="rich-sep" aria-hidden="true" />
      <button type="button" title="Titre" @mousedown.prevent @click="formatBlock('h2')">Titre</button>
      <button type="button" title="Sous-titre" @mousedown.prevent @click="formatBlock('h3')">Sous-titre</button>
      <button type="button" title="Paragraphe" @mousedown.prevent @click="formatBlock('p')">Texte</button>
      <button type="button" title="Citation" @mousedown.prevent @click="formatBlock('blockquote')">Citation</button>
      <span class="rich-sep" aria-hidden="true" />
      <button type="button" title="Liste à puces" @mousedown.prevent @click="exec('insertUnorderedList')">Liste</button>
      <button type="button" title="Liste numérotée" @mousedown.prevent @click="exec('insertOrderedList')">1. Liste</button>
      <span class="rich-sep" aria-hidden="true" />
      <button type="button" title="Insérer un lien" @mousedown.prevent @click="addLink">Lien</button>
      <button type="button" title="Insérer un bouton de téléchargement" @mousedown.prevent @click="addDownloadButton">
        Bouton téléchargement
      </button>
      <button type="button" title="Importer un fichier vers Supabase Storage et insérer le bouton" :disabled="uploadingFile" @mousedown.prevent @click="pickDownloadFile">
        {{ uploadingFile ? 'Envoi…' : 'Importer un fichier' }}
      </button>
      <span class="rich-sep" aria-hidden="true" />
      <button type="button" title="Annuler" @mousedown.prevent @click="exec('undo')">↶</button>
      <button type="button" title="Rétablir" @mousedown.prevent @click="exec('redo')">↷</button>
      <button type="button" title="Effacer la mise en forme" @mousedown.prevent @click="exec('removeFormat')">Effacer</button>
    </div>
    <div
      ref="el"
      class="rich-editor"
      contenteditable="true"
      role="textbox"
      aria-multiline="true"
      :data-placeholder="placeholder"
      :style="{ minHeight }"
      @input="onInput"
      @focus="focused = true"
      @blur="focused = false"
      @keyup="saveSelection"
      @mouseup="saveSelection"
      @paste="onPaste"
    />
    <input
      ref="fileInput"
      type="file"
      class="hidden"
      accept=".pdf,.zip,.rar,.7z,.doc,.docx,.odt,.rtf,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.md,.png,.jpg,.jpeg,.webp,.gif,.mp3,.m4a,.mp4,.webm,.mov"
      @change="onDownloadFileSelected"
    />
  </div>
</template>
