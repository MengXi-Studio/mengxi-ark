import { describe, expect, it } from 'vitest'
import { parseCliArgs } from '../args.js'

describe('parseCliArgs', () => {
	it('无参数：保持交互模式默认值', () => {
		expect(parseCliArgs([])).toEqual({
			projectName: undefined,
			template: undefined,
			features: [],
			yes: false,
			listFeatures: false,
			help: false
		})
	})

	it('解析位置参数、模板与逗号 / 重复 --with，并去重', () => {
		const args = parseCliArgs(['my-app', '-t', 'platform', '--with', 'persist-tabs,auth', '-w', 'persist-tabs', '-y'])
		expect(args).toMatchObject({
			projectName: 'my-app',
			template: 'platform',
			features: ['persist-tabs', 'auth'],
			yes: true
		})
	})

	it('未知模板报错', () => {
		expect(() => parseCliArgs(['--template', 'demo'])).toThrow('未知模板')
	})

	it('非交互模式缺少模板时报错', () => {
		expect(() => parseCliArgs(['-y'])).toThrow('必须显式指定 --template')
	})

	it('多个位置参数报错', () => {
		expect(() => parseCliArgs(['a', 'b'])).toThrow('只接受一个目标目录名')
	})

	it('未知选项报错', () => {
		expect(() => parseCliArgs(['--unknown'])).toThrow('参数解析失败')
	})

	it('--list-features / --help 可独立使用', () => {
		expect(parseCliArgs(['--list-features'])).toMatchObject({ listFeatures: true })
		expect(parseCliArgs(['-h'])).toMatchObject({ help: true })
	})
})
