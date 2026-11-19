use ntex::web;
use serde::{Deserialize, Serialize};

#[derive(Serialize)]
struct Hello {
    message: String,
}

// 1. نستخدم Result العادي ونوع الخطأ يكون متوافق مع ntex
async fn index() -> Result<web::HttpResponse, web::Error> {
    let body = Hello {
        message: "Hello from Ntex 🚀".into(),
    };
    Ok(web::HttpResponse::Ok().json(&body))
}

#[derive(Deserialize)]
struct GreetQuery {
    name: Option<String>,
}

async fn greet(q: web::types::Query<GreetQuery>) -> impl web::Responder {
    let name = q.name.clone().unwrap_or_else(|| "stranger".into());
    format!("Hello, {name}!")
}

#[ntex::main]
async fn main() -> std::io::Result<()> {
    // 2. الـ closure لازم تكون async في الإصدارات الحديثة
    web::HttpServer::new(async || {
        web::App::new()
            .route("/", web::get().to(index))
            .route("/greet", web::get().to(greet))
    })
    // 3. ممكن تحتاج تحدد SharedCfg لو الإصدار بيطلبها، لكن جرب من غيرها الأول
    .bind(("127.0.0.1", 8080))?
    .run()
    .await
}
