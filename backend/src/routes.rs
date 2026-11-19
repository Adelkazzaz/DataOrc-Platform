// src/routes.rs
use ntex::web;

pub fn configure(cfg: &mut web::ServiceConfig) {
    cfg.route("/", web::get().to(crate::handlers::index))
       .route("/greet", web::get().to(crate::handlers::greet));
}
