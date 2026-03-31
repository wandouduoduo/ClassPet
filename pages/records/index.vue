<template>
  <view class="page">
    <view class="header">
      <text class="title">评价记录（迁移中）</text>
    </view>

    <view class="content">
      <text class="hint">先把 ranking / 首页打通。后续再迁移 Records 的分页、撤回评价等逻辑。</text>
    </view>

    <view class="tabs">
      <view class="tab" @click="goPage('/pages/index/index')">首页</view>
      <view class="tab" @click="goPage('/pages/ranking/index')">排行榜</view>
      <view class="tab" @click="goPage('/pages/records/index')">记录</view>
      <view class="tab" @click="goPage('/pages/students/index')">学生</view>
    </view>
  </view>
</template>

<script setup>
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
  padding: 30rpx;
  box-sizing: border-box;
}
.hint {
  font-size: 26rpx;
  color: #666;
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

