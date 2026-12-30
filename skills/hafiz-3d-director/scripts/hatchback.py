"""Original right-hand drive city hatch. Local +X right, -Z forward. One unit = one meter."""
import argparse
import json
import math
from pathlib import Path

PAINT, TRIM, PAD, METAL = '#c64124', '#151e2b', '#354254', '#b1b8be'
HALF = math.pi/2

def group(name, pos):
    return dict(type='group',id=name,position=pos,children=[])

def part(parent,pos,size,color=TRIM,finish='plastic',rot=None,shape='box',name=None):
    item=dict(type=shape,position=pos,color=color,finish=finish)
    if shape=='torus':
        item.update(majorRadius=size[0],radius=size[1])
    else:
        item['size']=size
    if shape=='box':
        item['edgeRadius']=min(.055,min(size)*.25)
    if rot:
        item['rotation']=rot
    if name:
        item['id']=name
    if finish=='clearPlastic':
        item['opacity']=.09
    parent['children'].append(item)
    return item

def hatchback(prefix='city'):
    car=group(prefix,[0,0,0])
    def joint(parent,key,pos):
        item=group(prefix+'_'+key,pos)
        parent['children'].append(item)
        return item
    def body(pos,size,rot=None):
        return part(car,pos,size,PAINT,'enamel',rot)
    part(car,[0,.275,0],[1.34,.11,3.65],TRIM,'rubber')
    body([0,1.47,.255],[1.52,.09,2.05])
    body([0,.72,-1.415],[1.67,.19,1.04],[ -.08,0,0])
    body([0,.66,1.525],[1.67,.13,.72])
    part(car,[0,1.133,-.828],[1.455,.725,.021],'#82b7ce','clearPlastic',[-.42,0,0])
    part(car,[0,.65,-.963],[1.48,.45,.07])
    part(car,[0,.755,-.808],[1.52,.216,.394],PAD)
    part(car,[0,.86,-.80],[1.52,.042,.375],TRIM)
    part(car,[0,.694,-.595],[1.45,.016,.015],PAINT,'enamel')
    for x in [-.635,-.089,.089,.635]:
        part(car,[x,.79,-.604],[.163,.085,.025],TRIM)
        for i in range(3):
            part(car,[x,.763+i*.024,-.589],[.142,.006,.008],METAL,'steel')
    part(car,[0,.618,-.595],[.315,.202,.044])
    part(car,[0,.623,-.57],[.274,.132,.009],'#23507b')
    for i in range(4):
        part(car,[-.096+.064*i,.628,-.562],[.044,.043,.006],['#52d3ed','#eb9a42','#69b499','#829cda'][i])
    part(car,[0,.434,-.14],[.23,.195,.83])
    part(car,[0,.539,-.228],[.134,.012,.222],METAL,'steel')
    part(car,[0,.576,-.236],[.027,.085,.027],TRIM,'steel',shape='cylinder')
    part(car,[0,.633,-.236],[.065,.068,.093],PAD,'plastic',shape='sphere',name=prefix+'_gear')
    for x in [-.095,0,.095]:
        part(car,[x,.506,-.535],[.06,.028,.06],METAL,'steel',[HALF,0,0],'cylinder')
    for z in [.018,.158]:
        part(car,[0,.536,z],[.053,.009],METAL,'steel',[HALF,0,0],'torus')
    # Driver cluster, radial ticks and needles
    part(car,[.376,.855,-.678],[.401,.184,.174],TRIM)
    for x in [.292,.461]:
        part(car,[x,.852,-.587],[.078,.006],METAL,'steel',shape='torus')
        for i in range(13):
            a=(i-6)*.38
            part(car,[x+.064*math.sin(a),.852+.064*math.cos(a),-.583],[.004,.013,.004],'#deefee',rot=[0,0,-a])
        needle=joint(car,'speed' if x<.4 else 'rpm',[x,.852,-.576])
        part(needle,[0,.027,0],[.005,.059,.004],'#ff5339')
    part(car,[.38,.764,-.488],[.065,.23,.065],TRIM,'plastic',[1.24,0,0],'cylinder')
    column=joint(car,'column',[.38,.801,-.379])
    column['rotation']=[-.26,0,0]
    wheel=joint(column,'steer',[0,0,0])
    part(wheel,[0,0,0],[.17,.018],TRIM,'rubber',shape='torus')
    part(wheel,[0,0,0],[.338,.044,.032],PAD)
    part(wheel,[0,-.095,0],[.044,.145,.031],METAL,'steel')
    part(wheel,[0,0,.024],[.134,.111,.058],TRIM)
    part(wheel,[0,0,.055],[.044,.021,.007],METAL,'steel')
    for s in [-1,1]:
        for i in range(3):
            part(wheel,[s*(.083+i*.021),.002,.02],[.012,.015,.007],METAL)
    for x,key in [(.335,'brake'),(.503,'gas')]:
        pedal=joint(car,key,[x,.538,-.821])
        part(pedal,[0,-.073,.035],[.021,.156,.021],METAL,'steel',[-.44,0,0])
        part(pedal,[0,-.135,.078],[.078,.081,.024],TRIM,'rubber',[-.44,0,0])
    part(car,[0,1.381,-.58],[.022,.12,.027])
    part(car,[0,1.326,-.58],[.243,.079,.04])
    part(car,[0,1.326,-.558],[.221,.058,.006],'#8497a7','steel')
    for x in [-.51,.122]:
        w=joint(car,'wipeL' if x<0 else 'wipeR',[x,.871,-.985])
        w['rotation']=[-.42,0,0]
        blade=joint(w,'bladeL' if x<0 else 'bladeR',[0,0,0])
        part(blade,[.278,0,0],[.56,.015,.014],TRIM,'rubber')
    for s,side in [(-1,'L'),(1,'R')]:
        x=s*.38
        for z,row in [(.102,'front'),(.921,'rear')]:
            seat=joint(car,row+side,[x,.49,z])
            part(seat,[0,-.064,0],[.54,.162,.49],PAD,'rubber')
            part(seat,[0,.256,.233],[.534,.633,.144],PAD,'rubber',[.14,0,0])
            for u in [-.204,.204]:
                part(seat,[u,.25,.173],[.092,.596,.11],TRIM,'rubber',[.14,0,0])
                part(seat,[u*.84,.25,.12],[.009,.531,.012],PAINT,rot=[.14,0,0])
                part(seat,[u*.38,.595,.286],[.019,.135,.019],METAL,'steel')
            part(seat,[0,.696,.291],[.317,.211,.13],PAD,'rubber')
        body([s*.765,1.139,-.82],[.076,.756,.064],[-.42,0,0])
        body([s*.772,1.139,1.432],[.104,.822,.221],[.455,0,0])
        body([s*.793,.88,.152],[.067,1.136,.065])
        body([s*.798,.273,-.01],[.107,.144,1.86])
        for row,z,length in [('A',-.936,1.052),('B',.192,.734)]:
            door=joint(car,'door'+row+side,[s*.799,.573,z])
            mid=length/2
            part(door,[0,0,mid],[.088,.484,length],PAINT,'enamel')
            part(door,[-s*.058,.005,mid],[.048,.41,length*.95],PAD)
            part(door,[-s*.094,.042,mid],[.064,.069,.35])
            part(door,[s*.054,.15,length-.161],[.026,.031,.154],METAL,'steel')
            part(door,[-s*.088,.145,mid],[.03,.021,.117],METAL,'steel')
            start=.27 if row=='A' else 0
            glass=joint(door,'glass'+row+side,[0,.54,mid+start/2])
            part(glass,[0,0,0],[.016,.602,length-start],'#9bc6d9','clearPlastic')
            if row=='A':
                part(door,[s*.095,.308,.112],[.203,.118,.099],PAINT,'enamel')
                part(door,[s*.101,.308,.164],[.158,.087,.009],'#9bafc0','steel')
        body([s*.789,.741,1.302],[.11,.264,.726])
        part(car,[s*.78,1.139,1.121],[.019,.548,.371],'#8ebcda','clearPlastic')
        for z,axle in [(-1.243,'F'),(1.243,'B')]:
            hub=joint(car,'hub'+axle+side,[s*.741,.294,z])
            tire=joint(hub,'tire'+axle+side,[0,0,0])
            part(tire,[0,0,0],[.588,.19,.588],'#111722','rubber',[0,0,HALF],'cylinder')
            part(tire,[.099*s,0,0],[.202,.016],METAL,'steel',[0,HALF,0],'torus')
            for i in range(6):
                part(tire,[.102*s,0,0],[.015,.042,.399],METAL,'steel',[i*math.pi/6,0,0])
            part(tire,[.119*s,0,0],[.104,.033,.104],PAD,'steel',[0,0,HALF],'cylinder')
            body([s*.754,.509,z+(.494 if z>0 else -.494)],[.158,.588,.36])
        part(car,[s*.557,.68,-1.938],[.417,.133,.036],'#e5f5ff','ceramic')
        part(car,[s*.7,.786,1.918],[.181,.221,.04],'#b91428','enamel')
    for s in [-1,1]:
        body([0,.423,s*1.824],[1.643,.382,.184])
        part(car,[0,.391,s*1.924],[.398,.109,.021],TRIM)
    part(car,[0,.635,-1.939],[.697,.183,.039])
    for i in range(4):
        part(car,[0,.58+i*.038,-1.96],[.65,.008,.009],PAD,'steel')
    hatch=joint(car,'hatch',[0,1.451,1.288])
    part(hatch,[0,-.312,.157],[1.421,.681,.032],'#93bed0','clearPlastic',[.47,0,0])
    part(hatch,[0,-.738,.56],[1.365,.355,.122],PAINT,'enamel')
    part(hatch,[0,-.569,.413],[1.36,.073,.306],PAINT,'enamel')
    part(hatch,[0,-.698,.63],[.231,.034,.019],METAL,'steel')
    # Window seals, headliner, trunk lining and bumper inserts
    part(car,[0,1.418,.26],[1.49,.022,2.01],'#9a9a96')
    part(car,[0,1.394,.23],[.206,.027,.117],'#f3e2bc')
    part(car,[0,.741,1.522],[1.36,.036,.648],PAD,'rubber')
    part(car,[0,.289,-1.928],[1.524,.095,.061],TRIM)
    part(car,[0,.43,-1.939],[1.042,.167,.059],TRIM)
    part(car,[0,.435,-1.976],[.376,.087,.018],PAD)
    part(car,[0,.297,1.932],[1.474,.103,.046],TRIM)
    for s in (-1,1):
        body([s*.757,1.445,.256],[.096,.089,2.117])
        part(car,[s*.766,1.39,.267],[.062,.035,2.026])
        part(car,[s*.8,.82,1.218],[.075,.04,.641])
        part(car,[s*.745,1.12,-.831],[.038,.715,.04],rot=[-.42,0,0])
        part(hatch,[s*.686,-.305,.157],[.079,.71,.079],PAINT,'enamel',[.47,0,0])
        part(car,[s*.663,.438,-1.928],[.196,.168,.053])
        part(car,[s*.672,.445,-1.964],[.092,.016,.092],'#dfeae6','ceramic',[HALF,0,0],'cylinder')
        part(car,[s*.59,.616,-1.961],[.389,.016,.016],METAL,'steel')
        part(car,[s*.735,.688,-1.962],[.052,.072,.012],'#ffb541')
        part(car,[s*.7,.753,1.947],[.153,.043,.011],'#f4dbc3')
        part(car,[s*.604,.362,1.925],[.166,.034,.012],'#ca2033')
        for z in (-1.243,1.243):
            for j in range(-3,4):
                a=j*.339
                part(car,[s*.809,.294+.339*math.cos(a),z+.339*math.sin(a)],
                     [.092,.056,.128],TRIM,'rubber',[a,0,0])
    return car

VIEWS={
 'driver':([.38,1.155,.152],[.38,.838,-.705],82),
 'passenger':([-.4,1.161,.155],[.141,.78,-.55],86),
 'rear':([0,1.185,1.049],[0,.875,-.78],73),
 'dash':([.31,1.035,-.225],[.375,.849,-.59],69),
 'follow':([0,2.82,6],[0,.61,-1],49),
 'front':([3.36,1.66,-5.54],[0,.713,0],64),
 'trunk':([-2.7,1.71,5.36],[0,.853,.21],61)
}

def shot(view,start,end,prefix='city'):
    eye,target,fov=VIEWS[view]
    return dict(start=start,end=end,motion='idle',camera='wide',environment='custom',
                hideCharacter=True,position=[0,0,0],timeOfDay='morning',
                cinematic=dict(aperture=0),mount=dict(object=prefix,eye=eye,target=target,fov=fov))

def demo():
    road=group('street',[0,0,0])
    part(road,[0,-.075,-5],[40,.15,38],'#565d65','rubber')
    for i in range(10):
        part(road,[-1.54,.004,5-3*i],[.086,.008,1.54],'#fff6dd')
        for s in [-1,1]:
            part(road,[s*3.43,.08,5-3*i],[.71,.16,2.99],'#b8b7ab')
            part(road,[s*5.6,2,5-3*i],[3.5,4,2.97],['#ceaa89','#97b2bb','#e3d7c0'][i%3])
            part(road,[s*3.84,1.67,5-3*i],[.05,1.58,2],'#445768')
    tracks=[]
    def track(key,axis,points,prop='rotation'):
        values=[]
        for t,v in points:
            xyz=[0,0,0]
            xyz[axis]=v
            values.append(dict(time=t,value=xyz))
        tracks.append(dict(target='city'+('_'+key if key else ''),property=prop,keys=values))
    track('doorAR',1,[(0,0),(.85,1.05),(1.45,1.05),(2,0)])
    track('steer',2,[(2,0),(2.6,.64),(3.26,0)])
    for side in 'LR':
        track('hubF'+side,1,[(2,0),(2.6,.16),(3.26,0)])
        track('blade'+side,2,[(2.2,0),(2.86,1.42),(3.47,0)])
    travel=[(3.5,0),(4,.3),(4.5,1.2),(7.5,8.4),(8,9.3),(8.5,9.6)]
    track('',2,[(t,-v) for t,v in travel],'position')
    for axle in ('FL','FR','BL','BR'):
        track('tire'+axle,0,[(t,-v/.294) for t,v in travel])
    for dial in ('speed','rpm'):
        track(dial,2,[(0,2.25),(3.5,2.25),(4.5,1.86),(7.5,1.86),(8.5,2.25)])
    track('gas',0,[(3.5,0),(4,-.23),(7.4,0)])
    track('brake',0,[(7.5,0),(8,-.23),(8.5,0)])
    track('hatch',0,[(8.6,0),(9.65,-1.4),(10.3,-1.4),(11.5,0)])
    cuts=[('front',0,2),('driver',2,4),('passenger',4,5.6),('rear',5.6,7),('follow',7,8.5),('trunk',8.5,11.5)]
    return dict(version=1,character='HAFIZ_001',universe='hafiz-v1',motionRig='articulated',
                title='HAFIZ • Kabin Kota',aspect='portrait',duration=11.5,
                shots=[shot(*c) for c in cuts],objects=[road,hatchback()],tracks=tracks)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('output',type=Path)
    parser.add_argument('--asset',action='store_true')
    args=parser.parse_args()
    with args.output.open('x',encoding='utf8') as out:
        json.dump(hatchback() if args.asset else demo(),out,indent=2)
