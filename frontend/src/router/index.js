import { createRouter, createWebHashHistory } from "vue-router";
import IsActiveUuid from "../composables/isActiveUuid";
import { state } from '@/store/previosRoute';


const routes = [
  {
    path: "/",
    name: "/",
    component: () => import("@/views/AboutView.vue"),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: '/profileuser',
    name: 'profile',
    component: () => import('@/views/ProfileUserView.vue'),
    meta:{
      requireAuth: true
    }
  },

  {
    path: '/auth',
    name: 'auth',
    component: () => import('@/views/AuthView.vue'),
    meta:{
      requireAuth: false
    }
  },

  {
    path: "/candidatos",
    name: "candidatos",
    component: () => import('@/views/CandidatosView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/sucursales",
    name: "sucursales",
    component: () => import('@/views/SucursalesView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/cargos",
    name: "cargos",
    component: () => import('@/views/CargosView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/personal",
    name: "personal",
    component: () => import('@/views/PersonalView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/sedes",
    name: "sedes",
    component: () => import('@/views/SedesView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/fuentes",
    name: "fuentes",
    component: () => import('@/views/FuentesView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/entrevistas/:id?",
    name: "entrevistas",
    component: () => import('@/views/EntrevistasView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/reporteGeneral",
    name: "reporteGeneral",
    component: () => import('@/views/ReporteGeneralView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/regiones",
    name: "regiones",
    component: () => import('@/views/RegionesView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/limitantes",
    name: "limitantes",
    component: () => import('@/views/LimitantesView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/detalleentrevistas/:id",
    name: "detalleentrevistas",
    component: () => import('@/views/DetalleEntrevistasView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/programarEntrevistas",
    name: "programarEntrevistas",
    component: () => import('@/views/ProgramarEntrevista.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/programadas",
    name: "programadas",
    component: () => import('@/views/ReporteProgramadasView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/procesadas",
    name: "procesadas",
    component: () => import('@/views/ReporteProcesadasView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/reportestatus",
    name: "reportestatus",
    component: () => import('@/views/ReporteStatusView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  // {
  //   path: "/editarentrevista/:id",
  //   name: "editarentrevista",
  //   component: () => import('@/views/EditarEntrevista.vue'),
  //   meta: {
  //     requireAuth: true,
  //   },
  // },

  {
    path: "/createUsers",
    name: "createUsers",
    component: () => import('@/views/CreateUsersView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/consultperson",
    name: "consultperson",
    component: () => import('@/views/ConsultarPersonaView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/todoMenu/:id",
    name: "todoMenu",
    component: () => import('@/views/MyTodoMenuView.vue'),
    meta: {
      requireAuth: true,
    },
  },
  {
    path: "/evaluaciones/:param?/:idsolicitud?", //parametro opcional para que el user no reescriba la cedula
    name: "evaluaciones",
    component: () => import('@/views/EvaluacionesView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    // path: '/gestorsolicitudes',
    path: "/gestorsolicitudes/:param?", //parametro opcional para que el user no reescriba la cedula
    name: "gestorsolicitudes",
    component: () => import('@/views/GestorSolicitudesView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/consultpersonconfidencial",
    name: "consultpersonconfidencial",
    component: () => import('@/views/ConsultarPersonaConfView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/detailSolicitudes/:id",
    name: "detailSolicitudes",
    component: () => import('@/views/DetailSolicitudesView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/bandejasolicitudes",
    name: "bandejasolicitudes",
    component: () => import('@/views/BandejaSolicitudesView.vue'),
     //component: () => import('@/views/GestionarSolicitudesView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/contactados",
    name: "contactados",
    component: () => import('@/views/ContactadosView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/postulados/:id",
    name: "postulados",
    component: () => import('@/views/PostuladosView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    // path: '/gestorsolicitudes',
    path: "/consultagestorsolicitudes", //parametro opcional para que el user no reescriba la cedula
    name: "consultagestorsolicitudes",
    component: () => import('@/views/ConsultaGestorSolicitudesView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/galleryphotos", //parametro opcional para que el user no reescriba la cedula
    name: "galleryPhotos",
    component: () => import('@/views/GalleryPhotosView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/cargaMasiva", //parametro opcional para que el user no reescriba la cedula
    name: "cargaMasiva",
    component: () => import('@/views/CargaMasivaView.vue'),
    meta: {
      requireAuth: true,
    },
  },

  {
    path: "/gestionarSolicitudes",
    name: "gestionarSolicitudes",
    component: () => import('@/views/GestionarSolicitudesView.vue'),
    meta: {
      requireAuth: true,
    },
  }, 

  {
    path: "/:pathMatch(.*)*",
    name: "nofoundpage",
    component: () => import('@/views/NoFoundPageView.vue'),
    meta: {
      requireAuth: false,
    },
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

router.beforeEach(async (to, from, next) => {
  const objUser = $cookies.get("auth");
  const uuid = objUser ? objUser.uuid : "";
  const setIsAuthenticated = objUser ? await IsActiveUuid(uuid) : "";

  const needAuth = to.meta.requireAuth;

  if (needAuth && !setIsAuthenticated) {
    next("auth");
  } else {
    
    state.previousRoute = from.fullPath;
    next();
  }
});

export default router;
