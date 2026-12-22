[![DOI](https://zenodo.org/badge/github/1480922865.svg)](https://doi.org/10.5281/zenodo.25244869)

# Forraje Disponible Intercoironal EMS
En este repositorio se encontrará la aplicación para calcular el forraje disponible del estrato intercoironal para la Estepa Magallánica Seca. 
Resultado del trabajo *Estimation of forage availability in the grasslands of southern Patagonia using medium spatial resolution imagery* (
D. Ferrante, P.Paredes y D. Maglione, En Revisión. RIA XXXX).

Se generó una app de Google Earth Engine https://appagropecuarias-518416.projects.earthengine.app/view/forrajedisponibleintercoironalems para obtener de pológonos, información (Geotiff y serie de tiempo) de Forraje Disponible del Estrato Intercoironal en zonas de estepa.

Para el cálculo de Forraje disponible del estrato intecoironal la app utiliza la ecuación:

$Forraje disponible intercoironal= 1.02 * Forraje disponible Oliva - 22.959$

donde:

de Oliva et al. 2019 https://besjournals.onlinelibrary.wiley.com/doi/full/10.1111/1365-2664.13408

$Forraje disponible Oliva= PPNA* IC/100$

$PPNA= PPN/0.475*0.2365$

$IC=-5.71+(0.7154*SQRT (PPNA))$

## Cómo citar / How to cite

DOI: https://doi.org/10.5281/zenodo.25244869
