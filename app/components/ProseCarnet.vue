<script setup lang="ts">
const props = defineProps<{ content: string; compact?: boolean }>()

const isHtml = computed(() => /<\/?(?:p|div|h[1-6]|ul|ol|li|strong|em|u|s|b|i|blockquote|a|br|hr|code|pre)\b/i.test(props.content || ''))

type Block =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] }

function escapeHtml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function inline(value: string) {
  return escapeHtml(value).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
}

const blocks = computed<Block[]>(() => {
  const lines = (props.content || '').replace(/\r\n/g, '\n').split('\n')
  const out: Block[] = []
  let paragraph: string[] = []
  let list: string[] = []

  const flushParagraph = () => {
    if (paragraph.length) {
      out.push({ type: 'paragraph', text: paragraph.join(' ') })
      paragraph = []
    }
  }
  const flushList = () => {
    if (list.length) {
      out.push({ type: 'list', items: list })
      list = []
    }
  }

  for (const raw of lines) {
    const line = raw.trim()
    if (!line) {
      flushParagraph()
      flushList()
      continue
    }
    if (line.startsWith('## ')) {
      flushParagraph()
      flushList()
      out.push({ type: 'heading', text: line.slice(3).trim() })
      continue
    }
    if (line.startsWith('# ')) {
      flushParagraph()
      flushList()
      out.push({ type: 'heading', text: line.slice(2).trim() })
      continue
    }
    if (line.startsWith('- ')) {
      flushParagraph()
      list.push(line.slice(2).trim())
      continue
    }
    flushList()
    paragraph.push(line)
  }
  flushParagraph()
  flushList()
  return out
})
</script>

<template>
  <div v-if="isHtml" class="prose-carnet" :class="compact ? 'prose-compact' : ''" v-html="content" />
  <div v-else class="prose-carnet" :class="compact ? 'prose-compact' : ''">
    <template v-for="(block, i) in blocks" :key="i">
      <h3 v-if="block.type === 'heading'">{{ block.text }}</h3>
      <p v-else-if="block.type === 'paragraph'" v-html="inline(block.text)" />
      <ul v-else>
        <li v-for="(item, j) in block.items" :key="j" v-html="inline(item)" />
      </ul>
    </template>
  </div>
</template>
