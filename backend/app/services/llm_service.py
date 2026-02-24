import os
import json
from typing import Dict, List, Any
from openai import OpenAI

client = None


def get_client() -> OpenAI:
    global client
    if client is None:
        api_key = os.getenv("DEEPSEEK_API_KEY")
        base_url = os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com")
        
        if not api_key:
            raise ValueError("DEEPSEEK_API_KEY not set in environment variables")
        
        client = OpenAI(api_key=api_key, base_url=base_url)
    
    return client


SYSTEM_PROMPT = """你是一位专业的体态评估专家和物理治疗师。
根据以下体态分析数据，为用户提供专业、易懂的改善建议。

请按以下格式输出建议：

## 📊 体态评估报告

### 🎯 综合评分：{score}/10

### ⚠️ 需要关注的问题
[列出主要问题，每条一行]

### 💡 改善建议
[针对每个问题给出具体可执行的建议]

### 🏋️ 推荐动作
[推荐 2-3 个简单有效的改善动作]

### 📅 建议复查周期
[根据严重程度给出复查建议]

注意：
1. 建议要通俗易懂，非专业用户也能理解
2. 改善动作要具体，说明要点和注意事项
3. 如果问题严重，建议寻求专业帮助
4. 保持积极鼓励的语气
"""


def get_status_description(angle: float, thresholds: Dict[str, float]) -> str:
    """Get status description based on angle and thresholds."""
    normal = thresholds.get('normal', 10)
    mild = thresholds.get('mild', 20)
    moderate = thresholds.get('moderate', 30)
    
    if angle <= normal:
        return "正常"
    elif angle <= mild:
        return "轻度异常"
    elif angle <= moderate:
        return "中度异常"
    else:
        return "重度异常"


THRESHOLDS = {
    'neck': {'normal': 10, 'mild': 20, 'moderate': 30},
    'shoulder': {'normal': 3, 'mild': 6, 'moderate': 10},
    'spine': {'normal': 170, 'mild': 160, 'moderate': 150},
    'pelvic': {'normal': 5, 'mild': 10, 'moderate': 15},
}


async def generate_suggestion(angles: Dict[str, float], issues: List[Dict]) -> str:
    """Generate posture improvement suggestion using LLM."""
    try:
        c = get_client()
        
        neck_status = get_status_description(angles.get('neck_angle', 0), THRESHOLDS['neck'])
        shoulder_status = get_status_description(angles.get('shoulder_level_angle', 0), THRESHOLDS['shoulder'])
        spine_status = get_status_description(180 - angles.get('spine_curvature', 180), THRESHOLDS['spine'])
        pelvic_status = get_status_description(abs(angles.get('pelvic_tilt', 0)), THRESHOLDS['pelvic'])
        
        score = calculate_score(angles)
        
        user_prompt = f"""分析数据：
- 头部前倾角: {angles.get('neck_angle', 0)}° ({neck_status})
- 肩部水平角: {angles.get('shoulder_level_angle', 0)}° ({shoulder_status})
- 脊柱曲度: {angles.get('spine_curvature', 180)}° ({spine_status})
- 骨盆倾斜: {angles.get('pelvic_tilt', 0)}° ({pelvic_status})
- 综合评分: {score}/10

检测到的问题:
{json.dumps(issues, ensure_ascii=False, indent=2)}
"""
        
        response = c.chat.completions.create(
            model="deepseek-chat",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt}
            ],
            max_tokens=1000,
            temperature=0.7,
        )
        
        return response.choices[0].message.content
        
    except Exception as e:
        print(f"LLM call failed: {e}")
        return get_fallback_suggestion(angles, issues)


def calculate_score(angles: Dict[str, float]) -> int:
    """Calculate overall posture score."""
    score = 10
    
    if angles.get('neck_angle', 0) > 10:
        score -= min(3, (angles['neck_angle'] - 10) // 5 + 1)
    
    if angles.get('shoulder_level_angle', 0) > 3:
        score -= min(2, (angles['shoulder_level_angle'] - 3) // 2 + 1)
    
    spine_deviation = abs(180 - angles.get('spine_curvature', 180))
    if spine_deviation > 10:
        score -= min(3, spine_deviation // 10 + 1)
    
    if abs(angles.get('pelvic_tilt', 0)) > 5:
        score -= min(2, (abs(angles['pelvic_tilt']) - 5) // 5 + 1)
    
    return max(1, score)


def get_fallback_suggestion(angles: Dict[str, float], issues: List[Dict]) -> str:
    """Fallback suggestion when LLM is unavailable."""
    score = calculate_score(angles)
    
    suggestion = f"""## 📊 体态评估报告

### 🎯 综合评分：{score}/10

### ⚠️ 需要关注的问题
"""
    
    if angles.get('neck_angle', 0) > 10:
        suggestion += f"- 头部存在前倾现象，建议注意日常姿势\n"
    if angles.get('shoulder_level_angle', 0) > 3:
        suggestion += f"- 肩部存在高低不平，建议加强肩部平衡训练\n"
    if abs(180 - angles.get('spine_curvature', 180)) > 10:
        suggestion += f"- 脊柱存在一定曲度，建议进行核心力量训练\n"
    if abs(angles.get('pelvic_tilt', 0)) > 5:
        suggestion += f"- 骨盆存在倾斜，建议注意站姿和坐姿\n"
    
    if score >= 8:
        suggestion += "\n### 💡 总体评价\n您的体态保持良好，继续保持！\n"
    else:
        suggestion += "\n### 💡 改善建议\n1. 每天进行5-10分钟的伸展运动\n2. 注意日常姿势，避免长时间保持同一姿势\n3. 建议进行专业的体态评估\n"
    
    suggestion += "\n### 📅 建议复查周期\n建议每周评估一次，持续关注体态变化。"
    
    return suggestion
