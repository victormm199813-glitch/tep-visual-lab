import type {Input} from './model'
export const presets:Input[]=[
 {load:'basal',reserve:'conservada',shock:false},
 {load:'moderada',reserve:'conservada',shock:false},
 {load:'elevada',reserve:'reducida',shock:false},
 {load:'elevada',reserve:'reducida',shock:true}
]
export const scenes=['Estado basal','Compensación','Disfunción del VD','Shock posible']
export const texts={
 baseline:['Dos ventrículos, un tabique','El ventrículo derecho (VD) envía sangre al pulmón. La sangre vuelve al corazón izquierdo y llena el ventrículo izquierdo (VI).','Prueba a subir la poscarga. Después, cambia solo la reserva del VD.'],
 reserve:['Menos margen de respuesta','En este ejemplo el VD mantiene el flujo en reposo, aunque su capacidad para aumentar la fuerza de contracción es menor.','Una reserva reducida puede pasar inadvertida en condiciones basales.'],
 adapted:['El VD compensa la sobrecarga','La obstrucción y la vasoconstricción aumentan la resistencia vascular pulmonar. Las arterias pueden distenderse menos. Aquí el VD sostiene el flujo al aumentar la fuerza de contracción.','Esta respuesta puede ser transitoria. Compara las dos reservas sin cambiar la poscarga.'],
 failure:['El VI recibe menos sangre','El VD se dilata y expulsa menos sangre. Disminuye el retorno pulmonar y el tabique puede desplazarse hacia el VI, lo que dificulta su llenado. La presión arterial sistémica se conserva inicialmente.','Una presión arterial conservada puede coexistir con disfunción del VD.'],
 shock:['Puede caer la perfusión','En este escenario, el gasto cardíaco cae y los tejidos reciben menos sangre. Si baja la presión arterial, puede disminuir el riego coronario del VD y empeorar su función.','El shock es una evolución posible. Solo aparece al elegir este escenario o al recorrer la guía.']
}
export const guide=[
 ['El circuito normal','Sigue el trayecto desde el VD hasta los pulmones. La sangre regresa al lado izquierdo del corazón.'],
 ['El émbolo llega al pulmón','Un émbolo de origen venoso puede atravesar la tricúspide y la válvula pulmonar. Al obstruir una rama aumenta el trabajo del VD.'],
 ['El tabique cambia de posición','Compara el espacio de los dos ventrículos en el mismo momento de la diástole. El VI dispone de menos espacio para llenarse.'],
 ['Una posible descompensación','En este ejemplo se deteriora la perfusión sistémica. No toda embolia pulmonar sigue esta trayectoria.']
]
