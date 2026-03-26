<script setup lang="ts">
import { ref, onMounted } from 'vue';
import ItemCard from './components/ItemCard.vue';
import ClaimModal from './components/ClaimModal.vue';

interface Item {
  itemID: string;
  category: string;
  title: string;
  description: string;
  priceHint: string;
  status: string;
}

const items = ref<Item[]>([]);
const isLoading = ref(true);
const isModalOpen = ref(false);
const selectedItem = ref<Item | null>(null);

const fetchItems = async () => {
  isLoading.value = true;
  try {
    // 使用 .env 中的環境變數
    const apiUrl = import.meta.env.VITE_GAS_API_URL;
    const response = await fetch(apiUrl);
    const data = await response.json();
    items.value = data;
  } catch (error) {
    console.error('Error fetching items:', error);
    // Seed data fallback
    items.value = [
      { itemID: 'A01', category: '大型用品', title: '嬰兒推車', description: '穩定性高，附贈提籃', priceHint: '15000', status: 'AVAILABLE' },
      { itemID: 'A02', category: '電器類', title: '溫奶器', description: '支援快速溫奶功能', priceHint: '2500', status: 'AVAILABLE' }
    ];
  } finally {
    isLoading.value = false;
  }
};

const openClaimModal = (item: Item) => {
  selectedItem.value = item;
  isModalOpen.value = true;
};

const handleConfirmClaim = async (data: { itemID: string, realName: string, displayName: string }) => {
  try {
    // API Call from .env
    const apiUrl = import.meta.env.VITE_GAS_API_URL;
    const response = await fetch(apiUrl, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (result.success) {
      alert('預定成功！感謝您的愛心。');
      isModalOpen.value = false;
      fetchItems();
    } else {
      alert(result.message);
    }
  } catch (error) {
    alert('提交失敗，請稍後再試。');
  }
};

onMounted(fetchItems);
</script>

<template>
  <div class="min-h-screen w-full bg-[#fdfbfb] p-6 text-[#333]">
    <header class="mb-10 text-center">
      <h1 class="text-3xl font-black tracking-tight text-gray-900 sm:text-4xl">🍼 寶寶許願池</h1>
      <p class="mt-4 font-medium text-gray-500">一份愛，陪伴孩子的第一步</p>
    </header>

    <main class="mx-auto max-w-5xl">
      <div v-if="isLoading" class="flex justify-center p-20">
        <div class="h-10 w-10 animate-spin rounded-full border-4 border-brand-warm border-t-transparent"></div>
      </div>

      <div v-else class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <ItemCard v-for="item in items" :key="item.itemID" 
          :item="item" 
          @claim="openClaimModal" />
      </div>
    </main>
    
    <ClaimModal 
      :item="selectedItem" 
      :is-open="isModalOpen" 
      @close="isModalOpen = false"
      @confirm="handleConfirmClaim" />

    <footer class="mt-24 pb-12 text-center text-[10px] font-bold uppercase tracking-widest text-gray-400">
      <div class="flex items-center justify-center gap-4">
        <span>ISO 27001 READY</span>
        <span class="h-1 w-1 rounded-full bg-gray-200"></span>
        <span>CLEAN ARCHITECTURE</span>
        <span class="h-1 w-1 rounded-full bg-gray-200"></span>
        <span>VIBE CODING v1.0</span>
      </div>
    </footer>
  </div>
</template>

<style>
/* Global styles */
input:focus {
  outline: none;
}
</style>
