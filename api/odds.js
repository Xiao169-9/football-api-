// api/odds.js
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');

  try {
    const url = 'https://i.sporttery.cn/api/fb/fb_match_info?callback=jsonpCallback';
    const response = await fetch(url);
    const text = await response.text();

    const jsonStr = text.replace(/^jsonpCallback\(/, '').replace(/\);?$/, '');
    const data = JSON.parse(jsonStr);

    const matches = (data.result || []).map(item => ({
      id: item.match_id || item.id,
      home_team: item.home_team,
      away_team: item.away_team,
      league: item.league_name || '未知联赛',
      handicap: parseFloat(item.handicap) || 0,
      spf: {
        home: parseFloat(item.spf_h) || 0,
        draw: parseFloat(item.spf_d) || 0,
        away: parseFloat(item.spf_a) || 0
      }
    })).filter(m => m.home_team && m.spf.home > 0);

    res.status(200).json({
      success: true,
      count: matches.length,
      matches: matches
    });
  } catch (error) {
    res.status(500).json({ success: false, error: '数据获取失败' });
  }
}
