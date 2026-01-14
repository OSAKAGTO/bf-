
import { GoogleGenAI } from "@google/genai";

export const getTacticalAdvice = async (stats: { score: number, kills: number, wave: number, weapon: string }) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `你是一個超級受歡迎的 Roblox 遊戲指導員，名字叫「閃電隊長」。
    玩家「${stats.weapon}」在剛才的冒險中表現如下：
    - 獲得分數：${stats.score}
    - 擊破方塊：${stats.kills}
    - 任務時長：${stats.wave} 單位
    
    請以活潑、充滿活力且具備遊戲指導精神的語氣（繁體中文），給予玩家一段簡短的評價。
    你可以誇獎他的操作，或是給他一個有趣的「進階挑戰建議」（例如：試著在跳躍中擊破方塊！）。
    字數請控制在 80 字以內，並確保使用繁體中文，可以加入一些表情符號增加趣味度！`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.9,
        topP: 0.95,
      }
    });
    return response.text;
  } catch (error) {
    console.error("AI Guide Error:", error);
    return "嘿！夥伴，你的表現太棒了！繼續加油，成為最強的霓虹大師吧！🚀";
  }
};

export const getLuckyAnalysis = async (lottoType: string, zodiac: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `你是一位遊戲占卜師。
    玩家詢問關於「${lottoType}」冒險區域的幸運指數。
    玩家的特質標籤：${zodiac}。
    
    請提供一段活潑的冒險運勢分析（繁體中文），並給出一個今日的幸運方塊代碼（1-50之間的一個數字）。
    語氣要充滿趣味感。`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 1,
        topP: 0.95,
      }
    });
    return response.text;
  } catch (error) {
    console.error("AI Analysis Error:", error);
    return "今日運勢大爆發！去尋找屬於你的幸運方塊吧！🌟";
  }
};
