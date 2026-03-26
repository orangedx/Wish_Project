<script setup lang="ts">
import { ref } from 'vue';

const props = defineProps<{
  item: {
    itemID: string;
    title: string;
  } | null;
  isOpen: boolean;
}>();

const emit = defineEmits(['close', 'confirm']);

const realName = ref('');
const displayName = ref('');
const isSubmitting = ref(false);

const handleConfirm = async () => {
  if (!realName.value || !displayName.value) return;
  
  isSubmitting.value = true;
  emit('confirm', {
    itemID: props.item?.itemID,
    realName: realName.value,
    displayName: displayName.value
  });
};
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4">
    <!-- Backdrop -->
    <div class="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" @click="emit('close')"></div>
    
    <!-- Modal Container -->
    <div class="relative w-full max-w-md scale-100 transform overflow-hidden rounded-3xl bg-white p-8 shadow-2xl transition-all">
      <div class="mb-6 text-center">
        <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-warm/10 text-brand-warm">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="h-6 w-6">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
          </svg>
        </div>
        <h2 class="mt-4 text-xl font-bold text-gray-900">認領確認</h2>
        <p class="text-sm text-gray-500">您選擇認領：<span class="font-semibold">{{ item?.title }}</span></p>
      </div>

      <div class="space-y-4">
        <div>
          <label class="block text-[10px] font-bold uppercase tracking-widest text-gray-400">真實姓名 (僅管理員可見)</label>
          <input 
            v-model="realName"
            type="text" 
            placeholder="王大明"
            class="mt-1 w-full rounded-xl border-gray-100 bg-gray-50 px-4 py-3 text-sm focus:border-brand-warm focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand-warm" />
        </div>
        
        <div>
          <label class="block text-[10px] font-bold uppercase tracking-widest text-gray-400">對外顯示暱稱 (顯示在許願池)</label>
          <input 
            v-model="displayName"
            type="text" 
            placeholder="神祕的大學室友"
            class="mt-1 w-full rounded-xl border-gray-100 bg-gray-50 px-4 py-3 text-sm focus:border-brand-warm focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand-warm" />
        </div>

        <div class="rounded-xl bg-blue-50/50 p-3 text-[10px] leading-relaxed text-blue-600">
          <strong>💡 隱私提示：</strong> 您的真實姓名將依據 ISO 27001 標準進行隔離，系統對外僅會顯示您的暱稱。認領後將產生一串唯一的加密 Hash 用於稽核。
        </div>
      </div>

      <div class="mt-8 flex gap-3">
        <button 
          @click="emit('close')"
          class="flex-1 rounded-xl border border-gray-100 py-3 text-sm font-semibold text-gray-400 transition-colors hover:bg-gray-50">
          取消
        </button>
        <button 
          @click="handleConfirm"
          :disabled="!realName || !displayName || isSubmitting"
          class="flex-1 rounded-xl bg-gray-900 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-20">
          {{ isSubmitting ? '處理中...' : '確認認領' }}
        </button>
      </div>
    </div>
  </div>
</template>
