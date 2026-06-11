<script setup lang="ts">
import { computed, ref } from "vue";
import {
  NButton,
  NButtonGroup,
  NColorPicker,
  NIcon,
  NInput,
  NModal,
  NSelect,
  NSlider,
} from "naive-ui";
import { BookmarkPlus, RotateCcw, Sparkles, Trash2 } from "lucide-vue-next";
import { useMakeupStore } from "../../store/makeup";
import type { FaceAccessory, HairStyle, MakeupFinish } from "../../types";

const props = defineProps<{
  section: string;
}>();

const store = useMakeupStore();
const showSaveModal = ref(false);
const presetName = ref("");

const finishOptions: { label: string; value: MakeupFinish }[] = [
  { label: "丝绒", value: "matte" },
  { label: "缎光", value: "satin" },
  { label: "水光", value: "glossy" },
];

const hairOptions: { label: string; value: HairStyle }[] = [
  { label: "短发", value: "bob" },
  { label: "长发", value: "long" },
  { label: "盘发", value: "updo" },
];

const accessoryOptions: { label: string; value: FaceAccessory }[] = [
  { label: "无", value: "none" },
  { label: "珍珠", value: "pearl" },
  { label: "银色", value: "silver" },
];

const title = computed(() => {
  const map: Record<string, string> = {
    makeup: "妆容",
    hair: "发型",
    skin: "皮肤",
    accessories: "面部装饰",
  };
  return map[props.section] ?? "妆造";
});

function savePreset() {
  store.saveCustomPreset(presetName.value);
  presetName.value = "";
  showSaveModal.value = false;
}
</script>

<template>
  <div class="makeup-panel">
    <div class="panel-header">
      <h2>{{ title }}</h2>
      <NButton quaternary circle size="tiny" title="重置" @click="store.reset()">
        <template #icon>
          <NIcon :component="RotateCcw" size="14" />
        </template>
      </NButton>
    </div>

    <section v-if="section === 'makeup'" class="panel-section">
      <div class="preset-row">
        <button
          v-for="preset in store.presets"
          :key="preset.id"
          class="preset-chip"
          @click="store.applyPreset(preset.id)"
        >
          <NIcon :component="Sparkles" size="12" />
          <span>{{ preset.name }}</span>
          <NButton
            v-if="preset.id.startsWith('makeup_')"
            quaternary
            circle
            size="tiny"
            title="删除"
            @click.stop="store.deleteCustomPreset(preset.id)"
          >
            <template #icon>
              <NIcon :component="Trash2" size="11" />
            </template>
          </NButton>
        </button>
      </div>

      <div class="control-block">
        <div class="control-title">口红</div>
        <NColorPicker v-model:value="store.state.lipstickColor" :show-alpha="false" />
        <NButtonGroup size="tiny">
          <NButton
            v-for="option in finishOptions"
            :key="option.value"
            :type="store.state.lipstickFinish === option.value ? 'primary' : 'default'"
            :secondary="store.state.lipstickFinish !== option.value"
            @click="store.setLipstickFinish(option.value)"
          >
            {{ option.label }}
          </NButton>
        </NButtonGroup>
        <NSlider v-model:value="store.state.lipstickGloss" :min="0" :max="1" :step="0.01" />
      </div>

      <div class="control-block">
        <div class="control-title">眼影</div>
        <NColorPicker v-model:value="store.state.eyeshadowColor" :show-alpha="false" />
        <NSlider v-model:value="store.state.eyeshadowIntensity" :min="0" :max="1" :step="0.01" />
      </div>

      <div class="control-block">
        <div class="control-title">腮红</div>
        <NColorPicker v-model:value="store.state.blushColor" :show-alpha="false" />
        <NSlider v-model:value="store.state.blushIntensity" :min="0" :max="1" :step="0.01" />
      </div>

      <div class="control-block">
        <div class="control-title">眉毛</div>
        <NColorPicker v-model:value="store.state.browColor" :show-alpha="false" />
        <NSlider v-model:value="store.state.browIntensity" :min="0" :max="1" :step="0.01" />
      </div>

      <NButton block secondary type="primary" @click="showSaveModal = true">
        <template #icon>
          <NIcon :component="BookmarkPlus" size="14" />
        </template>
        保存妆造
      </NButton>
    </section>

    <section v-else-if="section === 'hair'" class="panel-section">
      <div class="control-block">
        <div class="control-title">发色</div>
        <NColorPicker v-model:value="store.state.hairColor" :show-alpha="false" />
      </div>
      <div class="control-block">
        <div class="control-title">发型</div>
        <NSelect
          :value="store.state.hairStyle"
          :options="hairOptions"
          @update:value="(value) => store.setHairStyle(value as HairStyle)"
        />
      </div>
    </section>

    <section v-else-if="section === 'skin'" class="panel-section">
      <div class="control-block">
        <div class="control-title">肤色</div>
        <NColorPicker v-model:value="store.state.skinColor" :show-alpha="false" />
      </div>
      <div class="control-block">
        <div class="control-title">粗糙度</div>
        <NSlider v-model:value="store.state.skinRoughness" :min="0.1" :max="0.95" :step="0.01" />
      </div>
      <div class="control-block">
        <div class="control-title">光泽</div>
        <NSlider v-model:value="store.state.skinGlow" :min="0" :max="1" :step="0.01" />
      </div>
    </section>

    <section v-else class="panel-section">
      <div class="control-block">
        <div class="control-title">耳环</div>
        <NSelect
          :value="store.state.earrings"
          :options="accessoryOptions"
          @update:value="(value) => store.setEarrings(value as FaceAccessory)"
        />
      </div>
      <div class="control-block">
        <div class="control-title">项链</div>
        <NSelect
          :value="store.state.necklace"
          :options="accessoryOptions"
          @update:value="(value) => store.setNecklace(value as FaceAccessory)"
        />
      </div>
    </section>

    <NModal
      v-model:show="showSaveModal"
      title="保存妆造"
      preset="card"
      :style="{ maxWidth: '360px' }"
      :mask-closable="true"
    >
      <NInput
        v-model:value="presetName"
        placeholder="妆造名称（可选）"
        clearable
        @keyup.enter="savePreset"
      />
      <template #footer>
        <NButton type="primary" secondary @click="savePreset">保存</NButton>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.makeup-panel {
  display: flex;
  flex-direction: column;
  min-height: 100%;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 20px 12px;
}

.panel-header h2 {
  font-size: 18px;
  font-weight: 600;
  color: #3a2a35;
}

.panel-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 0 16px 20px;
}

.preset-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.preset-chip {
  min-height: 30px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: 1px solid #f0e8ed;
  background: #faf8f9;
  color: #5a4a55;
  border-radius: 8px;
  padding: 5px 8px;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.preset-chip:hover {
  border-color: #f0a1c2;
  background: #fceef4;
  color: #d46a9a;
}

.control-block {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 12px;
  border: 1px solid #f0e8ed;
  border-radius: 8px;
  background: #fff;
}

.control-title {
  font-size: 13px;
  font-weight: 600;
  color: #3a2a35;
}

:deep(.n-color-picker-trigger) {
  height: 34px;
  border-radius: 8px;
}
</style>
