<template>
  <view class="page">
    <view class="header">
      <text class="title">留言（迁移中）</text>
    </view>
    <view class="content">
      <text>后续迁移：留言板帖子、点赞/点踩、评论。</text>
    </view>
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
  color: #666;
  font-size: 26rpx;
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

