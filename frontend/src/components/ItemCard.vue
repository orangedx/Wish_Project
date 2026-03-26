<script setup lang="ts">
defineProps<{
  item: {
    itemID: string;
    category: string;
    title: string;
    description: string;
    priceHint: string;
    status: string;
  };
}>();

const emit = defineEmits(['claim']);
</script>

<template>
  <div class="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-all hover:shadow-md">
    <div class="flex justify-between items-start">
      <span class="inline-block rounded-full bg-[#f3f3f3] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-500">
        {{ item.category }}
      </span>
      <div v-if="item.status !== 'AVAILABLE'" class="flex items-center gap-1 text-[10px] font-medium text-brand-warm">
        <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-warm"></span>
        已被認領
      </div>
    </div>
    
    <h3 class="mt-4 text-lg font-bold text-gray-800">{{ item.title }}</h3>
    <p class="mt-1 text-xs leading-relaxed text-gray-500 line-clamp-2">{{ item.description }}</p>
    
    <div class="mt-8 flex items-baseline justify-between border-t border-gray-50 pt-4">
      <div class="flex flex-col">
        <span class="text-[10px] text-gray-400">參考價格</span>
        <span class="text-md font-bold text-brand-primary">~${{ item.priceHint }}</span>
      </div>
      
      <button 
        @click="emit('claim', item)"
        :disabled="item.status !== 'AVAILABLE'"
        class="rounded-full bg-gray-900 px-5 py-2 text-xs font-semibold text-white transition-all hover:bg-gray-800 disabled:bg-gray-100 disabled:text-gray-300">
        {{ item.status === 'AVAILABLE' ? '我要認領' : '已預定' }}
      </button>
    </div>
  </div>
</template>
