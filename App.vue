<script>
	import { storage } from './core/storage'

	export default {
		onLaunch: function() {
			console.log('App Launch')
			// 为 uni-app 运行环境设置后端基地址（本地联调）
			// 业务层会请求 '/classes'、'/classes/:id/students' 等，因此 baseURL 需要带上 '/api'
			storage.setItem('pet-garden-api-base', 'http://localhost:3002/api')
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		}
	}
</script>

<style>
	/*每个页面公共css */
</style>
