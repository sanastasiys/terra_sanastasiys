// Coordinates are percentages of the authored 1200 × 720 map image.
export const houses = [
 {id:'01',name:'Мох',type:'safari',capacity:2,price:4500,x:29.17,y:22.3,occupied:false,description:'Светлый сафари-шатёр среди хвойных деревьев. Терраса и неспешные завтраки на воздухе.'},
 {id:'02',name:'Папоротник',type:'safari',capacity:2,price:5000,x:44.17,y:19.3,occupied:true,description:'Уединённый шатёр с мягким светом и деревянной террасой.'},
 {id:'03',name:'Сосна',type:'aframe',capacity:4,price:7500,x:60.42,y:23,occupied:false,description:'Треугольный домик с большим окном, тёплым деревом и видом на сосны.'},
 {id:'04',name:'Кедр',type:'aframe',capacity:4,price:8500,x:77.92,y:32.7,occupied:false,description:'Просторный A-frame в тихой части леса с собственной террасой.'},
 {id:'05',name:'Туман',type:'dome',capacity:2,price:6500,x:45,y:44.5,occupied:false,description:'Панорамный геокупол для двоих: утренний туман и лес прямо за окном.'},
 {id:'06',name:'Луна',type:'dome',capacity:2,price:7000,x:62.5,y:50.4,occupied:true,description:'Купол с видом на ночное небо и мягким освещением.'},
 {id:'07',name:'Север',type:'aframe',capacity:6,price:11000,x:79.17,y:66,occupied:false,description:'Самый большой домик для семьи или компании, вдали от главной тропы.'},
 {id:'08',name:'Рассвет',type:'dome',capacity:4,price:9500,x:55.42,y:77.8,occupied:false,description:'Просторный купол у озера, где особенно красиво встречать рассвет.'}
];
export const types = {aframe:'A-frame',dome:'Dome',safari:'Safari'};
