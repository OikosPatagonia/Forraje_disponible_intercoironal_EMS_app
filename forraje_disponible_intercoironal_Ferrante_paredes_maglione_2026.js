//forraje disponible del estrato intercoironal para la Estepa Magallánica Seca. 
//Resultado del trabajo *Estimation of forage availability in the grasslands 
//of southern Patagonia using medium spatial resolution imagery* (
//D. Ferrante, P.Paredes y D. Maglione, En Revisión. RIA XXXX)

////////**************Calculo de Forraje disponible del estrato Intercoironal********** 
//*****************Estepa Magallánica Seca*********************
//Utilizando MOD17a3 500m anual

//Forraje disponible intercoironal= (1.02* Forraje disponible Oliva)-22.959

//Oliva et al. 2019 https://besjournals.onlinelibrary.wiley.com/doi/full/10.1111/1365-2664.13408
//Forraje disponible Oliva= PPNA* IC/100
//PPNA= PPN/0.475*0.2365
//IC=-5.71+(0.7154*SQRT (PPNA))
//forraje disponible oliva= PPNA*IC/100


// ======================================================
// APP GEE - MOD17A3HGF Forraje INTER
// AOI modelo + AOI usuario + año + raster + CSV + gráfico
// ======================================================

//// ======================================================
// APP ULTRA ESTABLE - MOD17A3HGF Forraje DORA
// EPSG:4326 + AOI usuario + gráfico + CSV + GeoTIFF
// ======================================================
var EMS= ee.FeatureCollection ('projects/appagropecuarias/assets/EMS')
// CAMBIAR POR TU ASSET
var areaModelo = ee.FeatureCollection(EMS);

// Años disponibles
var startYear = 2001;
var endYear = 2025;   // evitar 2025 si aún no está disponible

var crsOut = 'EPSG:4326';
var escala = 500;

var visINTER = {
  min: 0,
  max: 300,
  palette: ['fffcfd', 'e9eca9', 'cbf08f', 'abde6f', '75bf49', '2ea731', '208625']
};

// ======================================================
// 1. COLECCIÓN Y CÁLCULOS
// ======================================================

var mod17 = ee.ImageCollection('MODIS/061/MOD17A3HGF')
  .filterDate(startYear + '-01-01', (endYear + 1) + '-01-01')
  .select('Npp');

function calcularForraje(img) {
  var year = ee.Date(img.get('system:time_start')).get('year');

  var npp = img.multiply(1).rename('NPP');
 //var npp = img.rename('NPP_raw');
  
  var ppna = npp
    .divide(0.475)
    .multiply(0.2365)
    .rename('PPNA');

  var ic = ppna
    .sqrt()
    .multiply(0.7154)
    .add(-5.71)
    .rename('IC');

  var forrajeOliva = ppna
    .multiply(ic)
    .divide(100)
    .rename('Forraje_Oliva');

  var forrajeINTER = forrajeOliva
     .multiply(1.02)
    .subtract(22.959)
    .rename('Forraje_INTER');

  // IMPORTANTE:
  // NO usar clip acá.
  return npp
    //.addBands(ppna)
   // .addBands(ic)
   // .addBands(forrajeOliva)
    .addBands(forrajeINTER)
    .set('year', year)
    .set('system:time_start', img.get('system:time_start'));
}

var forrajeAnual = mod17.map(calcularForraje);

print('Años disponibles', forrajeAnual.aggregate_array('year'));

// ======================================================
// 2. INTERFAZ
// ======================================================

ui.root.clear();

var map = ui.Map();
map.setOptions('SATELLITE');
map.centerObject(areaModelo, 7);

var panel = ui.Panel({
  style: {
    width: '410px',
    padding: '10px'
  }
});

var salida = ui.Panel();

var titulo = ui.Label({
  value: 'Estimation of forage availability in the grasslands of southern Patagonia using medium spatial resolution imagery',
  style: {
    fontWeight: 'bold',
    fontSize: '20px'
  }
});
var nota=ui.Label({
  value:'NOTA IMPORTANTE: El modelo se ajustó a áreas de estepa.\n' +
  'Por lo tanto, para calculo de media y serie, evitar dibujar en áreas de mallines ',
  style: {
    fontWeight: 'bold',
    fontSize: '10px'
  }
});

var instrucciones = ui.Label(
  '1) Dibuje un polígono.\n' +
  '2) Elija un año.\n' +
  '3) Mostrar el raster, calcular promedio, graficar la serie o descargar datos.'
);

var years = [];
for (var y = startYear; y <= endYear; y++) {
  years.push(String(y));
}

var selectorYear = ui.Select({
  items: years,
  value: '2020',
  placeholder: 'Seleccionar año'
});

var botonVer = ui.Button({
  label: 'Mostrar imagen del año y calcular promedio',
  style: {stretch: 'horizontal'}
});

var botonSerie = ui.Button({
  label: 'Graficar serie temporal',
  style: {stretch: 'horizontal'}
});

var botonCSV = ui.Button({
  label: 'Descargar CSV serie temporal',
  style: {stretch: 'horizontal'}
});

var botonRaster = ui.Button({
  label: 'Descargar GeoTIFF del año',
  style: {stretch: 'horizontal'}
});

var botonLimpiar = ui.Button({
  label: 'Limpiar dibujo',
  style: {stretch: 'horizontal'}
});

// ======================================================
// 11. BOTÓN descarga de Manual de uso
// ======================================================
var manualPDF = ui.Label({
  value: '📘 Descargar Manual de Usuario',
  targetUrl: 'https://drive.google.com/uc?export=download&id=1brmfiWl7AXN0_VbTzjCEQmxvAtNxJ6i-',
  style: {
    color: 'blue',
    textDecoration: 'underline',
    fontSize: '14px',
    fontWeight: 'bold'
  }
});

panel.add(titulo);
panel.add(manualPDF);
panel.add(instrucciones);
panel.add(nota);
panel.add(ui.Label('Año:'));
panel.add(selectorYear);
panel.add(botonVer);
panel.add(botonSerie);
panel.add(botonCSV);
panel.add(botonRaster);
panel.add(botonLimpiar);
panel.add(salida);

ui.root.add(panel);
ui.root.add(map);

// ======================================================
// 3. CAPAS Y LEYENDA
// ======================================================

function agregarAreaModelo() {
  map.addLayer(
    areaModelo.style({
      color: 'yellow',
      fillColor: '00000000',
      width: 2
    }),
    {},
    'Área ajuste modelo'
  );
}

function limpiarMapa() {
  map.layers().reset();
  agregarAreaModelo();
}

limpiarMapa();

function crearLeyenda(titulo, vis) {
var legend = ui.Panel({
  layout: ui.Panel.Layout.Flow('vertical'),
  style: {
    position: 'bottom-left',
    padding: '8px',
    backgroundColor: 'white',
    width: '180px'
  }
});

/*
function crearLeyenda(titulo, vis) {
  var legend = ui.Panel({
    style: {
      position: 'bottom-left',
      padding: '8px',
      backgroundColor: 'white'
    }
  });
*/



  legend.add(ui.Label({
    value: titulo,
    style: {fontWeight: 'bold'}
  }));

  for (var i = 0; i < vis.palette.length; i++) {
    var valor = vis.min + (vis.max - vis.min) * i / (vis.palette.length - 1);

    var fila = ui.Panel({
      layout: ui.Panel.Layout.Flow('horizontal')
    });

    fila.add(ui.Label({
      style: {
        backgroundColor: '#' + vis.palette[i],
        padding: '8px',
        margin: '0 4px 4px 0'
      }
    }));

    fila.add(ui.Label(valor.toFixed(0)));
    legend.add(fila);
  }

  return legend;
}

map.add(crearLeyenda('Forraje Disponible Intercoironal (KgMS/ha)', visINTER));

// ======================================================
// 4. DIBUJO DEL AOI
// ======================================================

var drawingTools = map.drawingTools();
drawingTools.setShown(true);
drawingTools.setDrawModes(['polygon']);
drawingTools.layers().reset();

var dummy = ui.Map.GeometryLayer({
  geometries: null,
  name: 'Área de interés',
  color: 'red'
});

drawingTools.layers().add(dummy);
drawingTools.setShape('polygon');

function getAoi() {
  var layers = drawingTools.layers();

  if (layers.length() === 0) return null;

  var layer = layers.get(0);
  var geometries = layer.geometries();

  if (geometries.length() === 0) return null;

  return geometries.get(0);
}

function geomSegura(geom) {
  return ee.Geometry(geom).buffer(0, 1);
}

/*
function geomSegura(geom) {
  return ee.Geometry(geom)
    .buffer(0, 100)
    .simplify(100);
}*/

function mostrarAoiUsuario(geom) {
  map.addLayer(
    ee.FeatureCollection([ee.Feature(geom)]).style({
      color: 'red',
      fillColor: '00000000',
      width: 3
    }),
    {},
    'AOI usuario'
  );
}

drawingTools.onDraw(function() {
  limpiarMapa();

  var geom = getAoi();

  if (geom !== null) {
    mostrarAoiUsuario(geom);
    map.centerObject(geom, 9);
  }
});

drawingTools.onEdit(function() {
  limpiarMapa();

  var geom = getAoi();

  if (geom !== null) {
    mostrarAoiUsuario(geom);
  }
});

// ======================================================
// 5. FUNCIONES AUXILIARES ESTABLES
// ======================================================

function getImagenYear(year) {
  return ee.Image(
    forrajeAnual
      .filter(ee.Filter.eq('year', Number(year)))
      .first()
  );
}

function imagen4326(img) {
  return img.reproject({
    crs: crsOut,
    scale: escala
  });
}

function mascaraAOI(geom) {
  return ee.Image(0)
    .byte()
    .paint(ee.FeatureCollection([ee.Feature(geom)]), 1)
    .selfMask()
    .reproject({
      crs: crsOut,
      scale: escala
    });
}

function calcularStats(geom, year) {
  var img = imagen4326(
    getImagenYear(year).select([
      //'NPP',
     // 'PPNA',
     // 'IC',
     // 'Forraje_Oliva',
      'Forraje_INTER'
    ])
  );

   return img.reduceRegion({
    reducer: ee.Reducer.mean(),
    geometry: geom,
    crs: crsOut,
    scale: escala,
    bestEffort: true,
    maxPixels: 1e13,
    tileScale: 4
  });
}


function mostrarPromedios(geom, year) {
  var stats = calcularStats(geom, year);

  stats.evaluate(function(dic) {
    salida.add(ui.Label({
      value: 'Valor promedio - Año ' + year,
      style: {fontWeight: 'bold', margin: '10px 0 4px 0'}
    }));

    if (!dic || dic.Forraje_INTER === null) {
      salida.add(ui.Label('No se encontraron datos para ese polígono/año.'));
      return;
    }

  //  salida.add(ui.Label('NPP: ' + Number(dic.NPP).toFixed(4)));
  //  salida.add(ui.Label('PPNA: ' + Number(dic.PPNA).toFixed(4)));
  //  salida.add(ui.Label('IC: ' + Number(dic.IC).toFixed(4)));
  //  salida.add(ui.Label('Forraje Oliva: ' + Number(dic.Forraje_Oliva).toFixed(4)));
    salida.add(ui.Label('Forraje Disp. Inter. (KgMS/ha): ' + Number(dic.Forraje_INTER).toFixed(4)));
  });
}

function crearTablaSerie(geom) {
  var tabla = forrajeAnual.map(function(img) {
    var year = img.get('year');

  var img4326 = imagen4326(
      img.select([
       // 'NPP',
       // 'PPNA',
       // 'IC',
       // 'Forraje_Oliva',
        'Forraje_INTER'
      ])
    );

    var stats = img4326.reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: geom,
      crs: crsOut,
      scale: escala,
      bestEffort: true,
      maxPixels: 1e13,
      tileScale: 4
    });

    return ee.Feature(null)
      .set(stats)
      .set('year', year);
  });

  return ee.FeatureCollection(tabla)
    .filter(ee.Filter.notNull(['year', 'Forraje_INTER']));
}

// ======================================================
// 6. BOTÓN MOSTRAR AÑO
// ======================================================

botonVer.onClick(function() {
  salida.clear();

  var geom = getAoi();

  if (geom === null) {
    salida.add(ui.Label('Primero dibujá un polígono en el mapa.'));
    return;
  }

  var year = selectorYear.getValue();
  //var g = geom;
  var g = geomSegura(geom);

  var img = imagen4326(
    getImagenYear(year).select('Forraje_INTER')
  );

  var mask = mascaraAOI(g);

  var imgMostrar = img.updateMask(mask);

  limpiarMapa();

  map.addLayer(imgMostrar, visINTER, 'Forraje Intercoironal ' + year);
  mostrarAoiUsuario(g);
  map.centerObject(g, 9);

  salida.add(ui.Label('Mostrando Forraje Intercoironal para el año ' + year));

  mostrarPromedios(g, year);
});

// ======================================================
// 7. BOTÓN GRAFICAR SERIE TEMPORAL
// ======================================================
botonSerie.onClick(function() {
  salida.clear();

  var geom = getAoi();

  if (geom === null) {
    salida.add(ui.Label('Primero dibujá un polígono en el mapa.'));
    return;
  }

  var geomSeguro = ee.Geometry(geom)
    .buffer(0, 100)
    .simplify(500);

  var tablaSerie = ee.FeatureCollection(
    forrajeAnual.map(function(img) {

      var year = ee.Number(img.get('year'));

      var stats = img.select('Forraje_INTER').reduceRegion({
        reducer: ee.Reducer.mean(),
        geometry: geomSeguro,
        scale: 500,
        crs: img.select('Forraje_INTER').projection(),  // clave para MODIS
        bestEffort: true,
        maxPixels: 1e13
      });

      return ee.Feature(null)
        .set('year', year)
        .set('Forraje_INTER', stats.get('Forraje_INTER'));
    })
  )
  .filter(ee.Filter.notNull(['year', 'Forraje_INTER']));

  print('Tabla serie temporal', tablaSerie);

  var chart = ui.Chart.feature.byFeature({
    features: tablaSerie,
    xProperty: 'year',
    yProperties: ['Forraje_INTER']
  })
  .setChartType('LineChart')
  .setOptions({
    title: 'Serie temporal de Forraje Intercoironal',
    hAxis: {
      title: 'Año',
      format: '####'
    },
    vAxis: {
      title: 'Forraje Intercoironal (KgMS)'
    },
    pointSize: 5,
    lineWidth: 2
  });

  salida.add(chart);
});
/*
botonSerie.onClick(function() {
  salida.clear();

  var geom = getAoi();

  if (geom === null) {
    salida.add(ui.Label('Primero dibujá un polígono en el mapa.'));
    return;
  }

  var serie = ui.Chart.image.series({
    imageCollection: forrajeAnual.select('Forraje_INTER'),
    region: geom,
    reducer: ee.Reducer.mean(),
    scale: 500,
    xProperty: 'system:time_start'
  })
  .setChartType('LineChart')
  .setOptions({
    title: 'Serie anual de Forraje Intercoironal',
    hAxis: {
      title: 'Año',
      format: 'yyyy'
    },
    vAxis: {
      title: 'Forraje INTER'
    },
    pointSize: 5,
    lineWidth: 2
  });

  salida.add(serie);
});
*/
// ======================================================
// 8. BOTÓN DESCARGAR CSV
// ======================================================

botonCSV.onClick(function() {
  salida.clear();

  var geom = getAoi();

  if (geom === null) {
    salida.add(ui.Label('Primero dibujá un polígono en el mapa.'));
    return;
  }

  var g = geomSegura(geom);

  var tabla = crearTablaSerie(g);

  var url = tabla.getDownloadURL({
    format: 'CSV',
    filename: 'Serie_Forraje_INTER'
  });

  salida.add(ui.Label({
    value: 'Descargar CSV de la serie temporal',
    targetUrl: url,
    style: {
      color: 'blue',
      textDecoration: 'underline',
      fontWeight: 'bold'
    }
  }));
});

// ======================================================
// 9. BOTÓN DESCARGAR GEOTIFF
// ======================================================

botonRaster.onClick(function() {
  salida.clear();

  var geom = getAoi();

  if (geom === null) {
    salida.add(ui.Label('Primero dibuje un polígono en el mapa.'));
    return;
  }

  var year = selectorYear.getValue();
  var g = geomSegura(geom);

  var img = imagen4326(
    getImagenYear(year).select([
    //  'NPP',
     // 'PPNA',
     // 'IC',
    //  'Forraje_Oliva',
      'Forraje_INTER'
    ])
  );

  var mask = mascaraAOI(g);

  var imgDescarga = img.updateMask(mask);

  var url = imgDescarga.getDownloadURL({
    name: 'MOD17_Forraje_' + year,
    region: g,
    scale: escala,
    crs: crsOut,
    format: 'GEO_TIFF'
  });

  salida.add(ui.Label({
    value: 'Descargar GeoTIFF del año ' + year,
    targetUrl: url,
    style: {
      color: 'blue',
      textDecoration: 'underline',
      fontWeight: 'bold'
    }
  }));

  salida.add(ui.Label('Bandas: Forraje_INTER'));
});

// ======================================================
// 10. BOTÓN LIMPIAR
// ======================================================

botonLimpiar.onClick(function() {
  salida.clear();
  limpiarMapa();

  drawingTools.layers().reset();

  var nuevo = ui.Map.GeometryLayer({
    geometries: null,
    name: 'AOI dibujado',
    color: 'red'
  });

  drawingTools.layers().add(nuevo);
  drawingTools.setShape('polygon');

  salida.add(ui.Label('Dibujo limpiado. Puede dibujar un nuevo polígono.'));
});



