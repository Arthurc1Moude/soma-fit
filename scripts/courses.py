# Usage: python scripts/courses.py fitness-youtubers.zip
# Public video IDs and time metadata: https://www.kaggle.com/datasets/lostinworlds/fitness-youtubers
import json,sys,zipfile,csv,io,re
from pathlib import Path
data=[]
for author,n in enumerate(['Pamela','growingannanas']):
 for row in csv.DictReader(io.TextIOWrapper(zipfile.ZipFile(sys.argv[1]).open(n+'.csv'))):
  vid=row['video_id']
  t=row['title'].lower()
  match=re.search(r'\b(\d{1,2})\s*min',t)
  if not match or not re.fullmatch(r'[\w-]{11}',vid) or re.search('vlog|recipe|what i eat|meal prep|food challenge|q&a|healthy snacks',t):continue
  mins=int(match[1])
  if not 3<=mins<=90 or float(row['durationSecs'])<mins*45:continue
  tags=[label for key,label in [('full body|total body','全身'),('upper body','上肢'),('lower body','下肢'),('booty|glute|butt','臀部'),('legs?|thigh','腿部'),('arms?|shoulder','肩臂'),('back |posture','背部'),('abs?|core|belly|plank','核心'),('pilates','普拉提'),('cardio','有氧'),('hiit|tabata','间歇'),('strength|weight|dumbbell','力量'),('dance','舞蹈'),('stretch|flexibility|mobility','拉伸'),('warm up|warmup','热身'),('cool down','放松'),('walk','健走'),('yoga','瑜伽')] if re.search(r'\b(?:'+key+r')',t)]
  if not tags and not re.search('workout|training',t):continue
  low=bool(re.search('no jump|without jump|no hops',t))
  gear='无器械' if re.search('no equipment|without equipment|no weights',t) else '需器械' if re.search('dumbbell|with weights|resistance band',t) else ''
  level='轻松' if re.search('stretch|cool down|warm up|relax',t) else '挑战' if re.search('hiit|tabata|intense|advanced|extreme',t) else '适中'
  data.append([vid,author,mins,' · '.join(tags[:3]) or '居家训练',int(low),gear,level])
data.append(['5dUL78miMY0',2,16,'徒手背部训练',0,'无器械','适中'])
Path('client/courses.js').write_text('export default '+json.dumps(data,ensure_ascii=False,separators=(',',':')))
print(len(data),[sum(r[1]==n for r in data) for n in range(3)])
