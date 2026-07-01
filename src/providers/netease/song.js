import { request } from "./util.js"
import { map_song_list } from "./util.js"
import config from "../../config.js"

/**
 * 将 Cookie 字符串解析为对象
 */
const parseCookieString = (str) => {
    if (!str) return {}
    if (typeof str === 'object') return str
    const obj = {}
    str.split(';').forEach(pair => {
        const idx = pair.indexOf('=')
        if (idx > -1) {
            const k = pair.slice(0, idx).trim()
            const v = pair.slice(idx + 1).trim()
            if (k) obj[k] = v
        }
    })
    return obj
}

export const get_song_url = async (id, cookie = '') => {
    const rawCookie = cookie || config.NETEASE_COOKIE
    const cookieObj = parseCookieString(rawCookie)

    const data = {
        ids: '[' + id + ']',
        level: 'standard',
        encodeType: 'flac',
    }

    let res = {}
    let debugInfo = {
        cookie_set: !!config.NETEASE_COOKIE,
        cookie_length: (config.NETEASE_COOKIE || '').length,
        cookie_has_music_u: cookieObj.MUSIC_U ? true : false,
        request_cookie_keys: Object.keys(cookieObj),
        res_code: null,
        res_data_length: 0,
        res_first_url: null,
    }

    try {
        res = await request(
            'POST',
            `https://interface.music.163.com/eapi/song/enhance/player/url/v1`,
            data,
            {
                crypto: 'eapi',
                url: '/api/song/enhance/player/url/v1',
                cookie: cookieObj,
            },
        )
        debugInfo.res_code = res.code
        debugInfo.res_data_length = res.data ? res.data.length : 0
        debugInfo.res_first_url = res.data && res.data[0] ? res.data[0].url : null
    } catch (e) {
        debugInfo.error = e.message
        console.error(e)
    }

    const url = res.data && res.data[0]?.url?.replace('http://', 'https://')

    if (!url) {
        // 返回调试信息（@开头会被 api.js 当作文本返回，不重定向）
        return '@debug: ' + JSON.stringify(debugInfo)
    }

    return url
}

export const get_song_info = async (id, cookie = '') => {
    const ids = [id]
    const data = {
        c: '[' + ids.map((id) => '{"id":' + id + '}').join(',') + ']',
    }
    let res = await request('POST', `https://music.163.com/api/v3/song/detail`, data, {
        crypto: 'weapi',
    })

    if (!res.songs) {
        throw res
    }

    res = map_song_list(res)
    return res
}
