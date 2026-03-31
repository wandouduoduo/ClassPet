<template>
  <view class="page">
    <view class="header">
      <text class="title">积分排行榜</text>
    </view>

    <scroll-view class="content" scroll-y>
      <view v-if="isLoading" class="empty">
        <text>加载中...</text>
      </view>

      <view v-else-if="students.length === 0" class="empty">
        <text>暂无学生数据</text>
      </view>

      <view v-else class="list">
        <view v-for="(s, idx) in ranking" :key="s.id" class="row">
          <text class="rank">{{ idx + 1 }}</text>
          <text class="name">{{ s.name }}</text>
          <text class="points">⭐ {{ s.total_points }}</text>
        </view>
      </view>
    </scroll-view>

    <view class="tabs">
      <view class="tab" @click="goPage('/pages/index/index')">首页</view>
      <view class="tab" @click="goPage('/pages/ranking/index')">排行榜</view>
      <view class="tab" @click="goPage('/pages/records/index')">记录</view>
      <view class="tab" @click="goPage('/pages/students/index')">学生</view>
    </view>
  </view>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useClasses } from '../../core/classes'
import { useStudents } from '../../core/students'

const { init, loadClasses } = useClasses() as any
const { students, isLoading, loadStudents } = useStudents()

const ranking = computed(() => [...(students.value || [])].sort((a, b) => b.total_points - a.total_points))

const isLoading = isLoading

onMounted(async () => {
  await init()
  await loadStudents()
})

function goPage(url) {
  uni.navigateTo({ url })
}
</script>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.header {
  padding: 20rpx 30rpx;
  background: linear-gradient(90deg, #ff9f43, #ff6b81);
  color: #fff;
}

.title {
  font-size: 34rpx;
  font-weight: 600;
}

.content {
  flex: 1;
}

.empty {
  padding: 80rpx 0;
  text-align: center;
  color: #999;
  font-size: 26rpx;
}

.list {
  padding: 20rpx 30rpx;
}

.row {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1px solid rgba(0,0,0,0.06);
}

.rank {
  width: 80rpx;
  color: #ff9f43;
  font-size: 26rpx;
  font-weight: 700;
}

.name {
  flex: 1;
  font-size: 26rpx;
  color: #333;
}

.points {
  width: 220rpx;
  text-align: right;
  font-size: 26rpx;
  color: #444;
}

.tabs {
  display: flex;
  justify-content: space-around;
  padding: 14rpx 10rpx;
  background: #fff;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

.tab {
  font-size: 24rpx;
  color: #444;
}
</style>

