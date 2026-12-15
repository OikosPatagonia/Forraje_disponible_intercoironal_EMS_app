# Forraje_disponible_intercoironal_EMS_app
En este repositorio se encontrará la aplicación para calcular el forraje disponible del estrato intercoironal para la Estepa Magallánica Seca. 
Resultado del trabajo *Estimation of forage availability in the grasslands of southern Patagonia using medium spatial resolution imagery* (
D. Ferrante, P.Paredes y D. Maglione, En Revisión. RIA XXXX).

Para el cálculo de Forraje disponible del estrato intecoironal la app utiliza la ecuación:

$Forraje disponible intercoironal= 1.02 * Forraje disponible Oliva - 22.959$

donde:

de Oliva et al. 2019 https://besjournals.onlinelibrary.wiley.com/doi/full/10.1111/1365-2664.13408

Forraje disponible Oliva= PPNA* IC/100

PPNA= PPN/0.475*0.2365

IC=-5.71+(0.7154*SQRT (PPNA))

forraje disponible oliva= PPNA*IC/100
