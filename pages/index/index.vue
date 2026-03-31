<template>
  <view class="page">
    <view class="header">
      <text class="app-title">班级宠物园</text>
      <picker
        v-if="classNames.length"
        mode="selector"
        :range="classNames"
        :value="currentClassIndex"
        @change="onClassChange"
      >
        <view class="class-picker">
          <text>{{ currentClassName }}</text>
        </view>
      </picker>
    </view>

    <scroll-view class="content" scroll-y>
      <view v-if="loading" class="empty">
        <text>加载中...</text>
      </view>
      <view v-else-if="!students.length" class="empty">
        <text>暂无学生数据，请在 Web 端添加学生</text>
      </view>
      <view v-else class="students">
        <view v-for="s in students" :key="s.id" class="student-card">
          <view class="card-header">
            <text class="student-name">{{ s.name }}</text>
            <text class="level-badge">Lv.{{ getDisplayLevel(s) }}</text>
          </view>
          <view class="card-body">
            <text class="student-score">积分：{{ s.total_points }}</text>
            <view class="exp-block">
              <view class="exp-bar-bg">
                <view
                  class="exp-bar-fg"
                  :style="{ width: getStudentLevelProgress(s).percentage + '%' }"
                ></view>
              </view>
              <text class="exp-text">
                经验：{{ getStudentLevelProgress(s).current }}/{{ getStudentLevelProgress(s).required }}
              </text>
            </view>
            <view class="status-row">
              <text
                class="status-pill"
                :class="getPetStatus(s).status === 'dead' ? 'status-dead' : getPetStatus(s).status === 'injured' ? 'status-injured' : 'status-alive'"
              >
                {{ getPetStatus(s).label }}
              </text>
            </view>
            <text class="student-no" v-if="s.student_no">学号：{{ s.student_no }}</text>

            <view class="op-row">
              <view
                class="op-btn op-plus"
                @click="quickEval(s, 1)"
              >
                {{ opLoadingId === s.id ? '...' : '+1' }}
              </view>
              <view
                class="op-btn op-minus"
                @click="quickEval(s, -1)"
              >
                {{ opLoadingId === s.id ? '...' : '-1' }}
              </view>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <scroll-view class="tabs" scroll-x="true" show-scrollbar="false">
      <view class="tab" @click="goPage('/pages/index/index')">首页</view>
      <view class="tab" @click="goPage('/pages/ranking/index')">排行榜</view>
      <view class="tab" @click="goPage('/pages/students/index')">学生</view>
      <view class="tab" @click="goPage('/pages/records/index')">记录</view>
      <view class="tab" @click="goPage('/pages/preview/index')">图鉴</view>
      <view class="tab" @click="goPage('/pages/settings/index')">设置</view>
      <view class="tab" @click="goPage('/pages/admin/index')">管理</view>
      <view class="tab" @click="goPage('/pages/posts/index')">留言</view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useClasses } from '../../core/classes'
import { useStudents } from '../../core/students'

const { classes, currentClass, init, selectClass } = useClasses()
const { students, isLoading, loadStudents, getDisplayLevel, getStudentLevelProgress, getPetStatus, addEvaluation } = useStudents()

const loading = isLoading

const opLoadingId = ref<string | null>(null)

const classNames = computed(() => (classes.value || []).map(c => c.name))
const currentClassIndex = computed(() => {
  if (!currentClass.value) return 0
  const idx = classes.value.findIndex(c => c.id === currentClass.value?.id)
  return idx >= 0 ? idx : 0
})
const currentClassName = computed(() => currentClass.value?.name || '选择班级')

onMounted(async () => {
  await init()
  await loadStudents()
})

async function onClassChange(e) {
  const index = Number(e.detail.value || 0)
  const cls = classes.value[index]
  if (!cls) return
  await selectClass(cls)
  await loadStudents()
}

function goPage(url) {
  uni.navigateTo({ url })
}

async function quickEval(student: any, points: number) {
  if (!student?.id) return
  if (opLoadingId.value) return

  try {
    opLoadingId.value = student.id
    const reason = points > 0 ? '快速加分' : '快速扣分'
    const category = '学习'
    await addEvaluation(student.id, points, reason, category)
  } finally {
    opLoadingId.value = null
  }
}
</script>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 30rpx;
  background: linear-gradient(90deg, #ff9f43, #ff6b81);
  color: #fff;
}

.app-title {
  font-size: 32rpx;
  font-weight: 600;
}

.class-picker {
  padding: 8rpx 18rpx;
  border-radius: 999rpx;
  background-color: rgba(255, 255, 255, 0.2);
  font-size: 24rpx;
}

.content {
  flex: 1;
  padding: 20rpx 30rpx;
  box-sizing: border-box;
}

.empty {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 26rpx;
}

.students {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.student-card {
  width: 320rpx;
  padding: 20rpx;
  border-radius: 24rpx;
  background-color: #fff;
  box-shadow: 0 6rpx 20rpx rgba(0, 0, 0, 0.05);
  box-sizing: border-box;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.student-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
}

.level-badge {
  padding: 4rpx 12rpx;
  border-radius: 999rpx;
  background-color: #fff3e0;
  color: #ff9f43;
  font-size: 22rpx;
}

.card-body {
  margin-top: 12rpx;
}

.student-score {
  font-size: 24rpx;
  color: #ff9f43;
}

.exp-block {
  margin-top: 10rpx;
}

.exp-bar-bg {
  height: 10rpx;
  border-radius: 999rpx;
  background: rgba(255, 159, 67, 0.15);
  overflow: hidden;
}

.exp-bar-fg {
  height: 10rpx;
  background: linear-gradient(90deg, #ff9f43, #ff6b81);
  border-radius: 999rpx;
}

.exp-text {
  margin-top: 8rpx;
  font-size: 22rpx;
  color: #666;
}

.status-row {
  margin-top: 10rpx;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  padding: 4rpx 12rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  color: #fff;
  background-color: #34d399;
}

.status-alive {
  background-color: #34d399;
}

.status-injured {
  background-color: #f59e0b;
}

.status-dead {
  background-color: #ef4444;
}

.op-row {
  display: flex;
  justify-content: space-between;
  gap: 12rpx;
  margin-top: 12rpx;
}

.op-btn {
  flex: 1;
  text-align: center;
  padding: 10rpx 0;
  border-radius: 16rpx;
  font-size: 24rpx;
  font-weight: 600;
  color: #fff;
}

.op-plus {
  background-color: #ff9f43;
}

.op-minus {
  background-color: #fb7185;
}

.op-btn:active {
  opacity: 0.92;
}

.student-no {
  margin-top: 8rpx;
  font-size: 22rpx;
  color: #999;
}

.tabs {
  display: flex;
  align-items: center;
  padding: 14rpx 10rpx;
  background: #fff;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

.tab {
  font-size: 24rpx;
  color: #444;
  padding: 8rpx 12rpx;
  white-space: nowrap;
}
</style>
