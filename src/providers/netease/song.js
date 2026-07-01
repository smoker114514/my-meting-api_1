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
    } catch (e) {
        console.error(e)
    }

    const url = res.data && res.data[0]?.url?.replace('http://', 'https://')
    return url || `https://music.163.com/song/media/outer/url?id=${id}.mp3`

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
