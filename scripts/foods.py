"""Run from project root with a USDA SR Legacy April 2018 CSV zip as argv[1]."""
import csv, io, json, sys, zipfile
archive=zipfile.ZipFile(sys.argv[1])
def rows(name):
    f=next(n for n in archive.namelist() if n.endswith('/'+name+'.csv'))
    return csv.DictReader(io.TextIOWrapper(archive.open(f),encoding='utf-8-sig'))
energy={r['fdc_id']:float(r['amount']) for r in rows('food_nutrient') if r['nutrient_id']=='1008' and r['amount']}
foods=[[r['description'],energy[r['fdc_id']],int(r['fdc_id'])] for r in rows('food') if r['fdc_id'] in energy]
print(len(foods))
with open('client/usda.js','w') as f:
    f.write('// USDA FoodData Central, SR Legacy (April 2018) · kcal per 100 g\nexport default '+json.dumps(foods,ensure_ascii=False,separators=(',',':'))+';\n')
