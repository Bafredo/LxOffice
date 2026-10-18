use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct GradientStop {
    pub offset: f32, // 0.0 to 1.0 (or percentage)
    pub color: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct GradientConfig {
    pub gradient_type: String, // "linear" or "radial"
    pub angle_deg: f32,        // e.g. 0.0, 45.0, 90.0, 135.0, 180.0
    pub stops: Vec<GradientStop>,
}

impl Default for GradientConfig {
    fn default() -> Self {
        Self {
            gradient_type: "linear".to_string(),
            angle_deg: 90.0,
            stops: vec![
                GradientStop {
                    offset: 0.0,
                    color: "#3b82f6".to_string(),
                },
                GradientStop {
                    offset: 1.0,
                    color: "#1d4ed8".to_string(),
                },
            ],
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct ImageFilterConfig {
    pub brightness: f32, // default 100.0 (%)
    pub contrast: f32,   // default 100.0 (%)
    pub grayscale: f32,  // default 0.0 (%)
    pub sepia: f32,      // default 0.0 (%)
    pub blur_px: f32,    // default 0.0 (px)
    pub opacity: f32,    // default 100.0 (%)
}

impl Default for ImageFilterConfig {
    fn default() -> Self {
        Self {
            brightness: 100.0,
            contrast: 100.0,
            grayscale: 0.0,
            sepia: 0.0,
            blur_px: 0.0,
            opacity: 100.0,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct ShapeGraphicsInput {
    pub shape_id: String,
    pub fill_type: String, // "solid", "gradient", "picture", "none"
    pub fill_color: Option<String>,
    pub gradient: Option<GradientConfig>,
    pub image_url: Option<String>,
    pub stroke_color: String,
    pub stroke_width: f32,
    pub stroke_style: String, // "solid", "dashed", "dotted"
    pub shadow: bool,
    pub opacity: f32,
    #[serde(default)]
    pub fast_wireframe: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct ShapeGraphicsResult {
    pub svg_defs: String,
    pub fill_attribute: String,
    pub stroke_dasharray: String,
    pub filter_style: String,
    pub css_fill: String,
}

/// Converts an angle in degrees to SVG linearGradient (x1, y1, x2, y2) percentages
pub fn angle_to_svg_coords(angle_deg: f32) -> (f32, f32, f32, f32) {
    let rad = angle_deg.to_radians();
    // In SVG coordinate system: y increases downward.
    let dx = rad.sin();
    let dy = -rad.cos();

    let x1 = 50.0 - (dx * 50.0);
    let y1 = 50.0 - (dy * 50.0);
    let x2 = 50.0 + (dx * 50.0);
    let y2 = 50.0 + (dy * 50.0);

    (
        x1.clamp(0.0, 100.0),
        y1.clamp(0.0, 100.0),
        x2.clamp(0.0, 100.0),
        y2.clamp(0.0, 100.0),
    )
}

/// Generates SVG defs and fill attributes for shapes (solid, gradient, pattern/picture, or fast wireframe)
pub fn generate_shape_graphics(input: &ShapeGraphicsInput) -> ShapeGraphicsResult {
    let shape_id = if input.shape_id.trim().is_empty() {
        "lx-shape-fill".to_string()
    } else {
        input.shape_id.trim().to_string()
    };

    // Fast wireframe pipeline: during interactive moving and resizing, skip heavy pattern / filter generation
    if input.fast_wireframe {
        return ShapeGraphicsResult {
            svg_defs: String::new(),
            fill_attribute: "rgba(24, 90, 189, 0.08)".to_string(),
            stroke_dasharray: "4,3".to_string(),
            filter_style: String::new(),
            css_fill: "rgba(24, 90, 189, 0.08)".to_string(),
        };
    }

    let mut svg_defs = String::new();
    let fill_attribute: String;
    let css_fill: String;

    match input.fill_type.as_str() {
        "gradient" => {
            let grad_id = format!("grad-{}", shape_id);
            let grad = input.gradient.clone().unwrap_or_default();

            if grad.gradient_type == "radial" {
                let mut stops_xml = String::new();
                for s in &grad.stops {
                    let pct = (s.offset * 100.0).clamp(0.0, 100.0);
                    stops_xml.push_str(&format!(
                        r#"<stop offset="{:.1}%" stop-color="{}" />"#,
                        pct, s.color
                    ));
                }
                svg_defs = format!(
                    r#"<radialGradient id="{}" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">{}</radialGradient>"#,
                    grad_id, stops_xml
                );
            } else {
                let (x1, y1, x2, y2) = angle_to_svg_coords(grad.angle_deg);
                let mut stops_xml = String::new();
                for s in &grad.stops {
                    let pct = (s.offset * 100.0).clamp(0.0, 100.0);
                    stops_xml.push_str(&format!(
                        r#"<stop offset="{:.1}%" stop-color="{}" />"#,
                        pct, s.color
                    ));
                }
                svg_defs = format!(
                    r#"<linearGradient id="{}" x1="{:.1}%" y1="{:.1}%" x2="{:.1}%" y2="{:.1}%">{}</linearGradient>"#,
                    grad_id, x1, y1, x2, y2, stops_xml
                );
            }

            fill_attribute = format!("url(#{})", grad_id);
            let stop_strings: Vec<String> = grad
                .stops
                .iter()
                .map(|s| format!("{} {:.0}%", s.color, s.offset * 100.0))
                .collect();
            css_fill = format!("linear-gradient({:.0}deg, {})", grad.angle_deg, stop_strings.join(", "));
        }
        "picture" => {
            let pattern_id = format!("pat-{}", shape_id);
            let img_url = input.image_url.as_deref().unwrap_or("");
            svg_defs = format!(
                r#"<pattern id="{}" patternUnits="userSpaceOnUse" width="100%" height="100%" viewBox="0 0 100 100"><image href="{}" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid slice" /></pattern>"#,
                pattern_id, img_url
            );
            fill_attribute = format!("url(#{})", pattern_id);
            css_fill = format!("url('{}') center/cover no-repeat", img_url);
        }
        "none" => {
            fill_attribute = "transparent".to_string();
            css_fill = "transparent".to_string();
        }
        _ => {
            let col = input.fill_color.as_deref().unwrap_or("#eaf2fc");
            fill_attribute = col.to_string();
            css_fill = col.to_string();
        }
    }

    let stroke_dasharray = match input.stroke_style.as_str() {
        "dashed" => {
            let dash = (input.stroke_width * 3.0).max(4.0);
            let gap = (input.stroke_width * 2.0).max(3.0);
            format!("{},{}", dash, gap)
        }
        "dotted" => {
            let dot = input.stroke_width.max(1.5);
            let gap = (input.stroke_width * 2.0).max(3.0);
            format!("{},{}", dot, gap)
        }
        _ => "none".to_string(),
    };

    let mut filter_style = String::new();
    if input.shadow {
        filter_style.push_str("drop-shadow(2px 4px 6px rgba(0, 0, 0, 0.25)) ");
    }
    if (input.opacity - 100.0).abs() > 0.01 && input.opacity < 100.0 {
        let op = (input.opacity / 100.0).clamp(0.0, 1.0);
        filter_style.push_str(&format!("opacity({:.2}) ", op));
    }

    ShapeGraphicsResult {
        svg_defs,
        fill_attribute,
        stroke_dasharray,
        filter_style: filter_style.trim().to_string(),
        css_fill,
    }
}

/// Computes CSS filter string and SVG filter properties from ImageFilterConfig
pub fn compute_image_filter_css(config: &ImageFilterConfig) -> String {
    let mut filters: Vec<String> = Vec::new();

    if (config.brightness - 100.0).abs() > 0.1 {
        filters.push(format!("brightness({:.0}%)", config.brightness));
    }
    if (config.contrast - 100.0).abs() > 0.1 {
        filters.push(format!("contrast({:.0}%)", config.contrast));
    }
    if config.grayscale > 0.1 {
        filters.push(format!("grayscale({:.0}%)", config.grayscale));
    }
    if config.sepia > 0.1 {
        filters.push(format!("sepia({:.0}%)", config.sepia));
    }
    if config.blur_px > 0.05 {
        filters.push(format!("blur({:.1}px)", config.blur_px));
    }
    if (config.opacity - 100.0).abs() > 0.1 && config.opacity < 100.0 {
        filters.push(format!("opacity({:.0}%)", config.opacity));
    }

    if filters.is_empty() {
        "none".to_string()
    } else {
        filters.join(" ")
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_angle_to_svg_coords_horizontal_vertical() {
        let (x1, y1, x2, y2) = angle_to_svg_coords(90.0);
        assert!((x1 - 0.0).abs() < 1.0);
        assert!((x2 - 100.0).abs() < 1.0);
        assert!((y1 - 50.0).abs() < 1.0);
        assert!((y2 - 50.0).abs() < 1.0);

        let (x1_v, y1_v, x2_v, y2_v) = angle_to_svg_coords(180.0);
        assert!((x1_v - 50.0).abs() < 1.0);
        assert!((x2_v - 50.0).abs() < 1.0);
        assert!((y1_v - 0.0).abs() < 1.0);
        assert!((y2_v - 100.0).abs() < 1.0);
    }

    #[test]
    fn test_generate_shape_solid_fill() {
        let input = ShapeGraphicsInput {
            shape_id: "s1".to_string(),
            fill_type: "solid".to_string(),
            fill_color: Some("#ff0000".to_string()),
            gradient: None,
            image_url: None,
            stroke_color: "#000000".to_string(),
            stroke_width: 2.0,
            stroke_style: "solid".to_string(),
            shadow: false,
            opacity: 100.0,
            fast_wireframe: false,
        };
        let res = generate_shape_graphics(&input);
        assert_eq!(res.fill_attribute, "#ff0000");
        assert_eq!(res.stroke_dasharray, "none");
        assert!(res.svg_defs.is_empty());
    }

    #[test]
    fn test_generate_shape_gradient_fill() {
        let input = ShapeGraphicsInput {
            shape_id: "test123".to_string(),
            fill_type: "gradient".to_string(),
            fill_color: None,
            gradient: Some(GradientConfig {
                gradient_type: "linear".to_string(),
                angle_deg: 45.0,
                stops: vec![
                    GradientStop { offset: 0.0, color: "#fff".to_string() },
                    GradientStop { offset: 1.0, color: "#000".to_string() },
                ],
            }),
            image_url: None,
            stroke_color: "#185abd".to_string(),
            stroke_width: 1.5,
            stroke_style: "dashed".to_string(),
            shadow: true,
            opacity: 90.0,
            fast_wireframe: false,
        };
        let res = generate_shape_graphics(&input);
        assert_eq!(res.fill_attribute, "url(#grad-test123)");
        assert!(res.svg_defs.contains("linearGradient"));
        assert!(res.svg_defs.contains("grad-test123"));
        assert!(res.stroke_dasharray.contains(","));
        assert!(res.filter_style.contains("drop-shadow"));
        assert!(res.filter_style.contains("opacity(0.90)"));
    }

    #[test]
    fn test_generate_shape_picture_fill() {
        let input = ShapeGraphicsInput {
            shape_id: "pic_shape".to_string(),
            fill_type: "picture".to_string(),
            fill_color: None,
            gradient: None,
            image_url: Some("data:image/png;base64,abc123".to_string()),
            stroke_color: "#333".to_string(),
            stroke_width: 1.0,
            stroke_style: "dotted".to_string(),
            shadow: false,
            opacity: 100.0,
            fast_wireframe: false,
        };
        let res = generate_shape_graphics(&input);
        assert_eq!(res.fill_attribute, "url(#pat-pic_shape)");
        assert!(res.svg_defs.contains("pattern"));
        assert!(res.svg_defs.contains("pat-pic_shape"));
        assert!(res.svg_defs.contains("abc123"));
    }

    #[test]
    fn test_generate_shape_fast_wireframe() {
        let input = ShapeGraphicsInput {
            shape_id: "fast_shape".to_string(),
            fill_type: "picture".to_string(),
            fill_color: None,
            gradient: None,
            image_url: Some("data:image/png;base64,large_photo_string".to_string()),
            stroke_color: "#185abd".to_string(),
            stroke_width: 2.0,
            stroke_style: "solid".to_string(),
            shadow: true,
            opacity: 100.0,
            fast_wireframe: true,
        };
        let res = generate_shape_graphics(&input);
        assert!(res.svg_defs.is_empty());
        assert_eq!(res.fill_attribute, "rgba(24, 90, 189, 0.08)");
        assert_eq!(res.stroke_dasharray, "4,3");
        assert!(res.filter_style.is_empty());
    }

    #[test]
    fn test_compute_image_filter_css() {
        let cfg = ImageFilterConfig {
            brightness: 120.0,
            contrast: 110.0,
            grayscale: 50.0,
            sepia: 25.0,
            blur_px: 2.0,
            opacity: 80.0,
        };
        let css = compute_image_filter_css(&cfg);
        assert!(css.contains("brightness(120%)"));
        assert!(css.contains("contrast(110%)"));
        assert!(css.contains("grayscale(50%)"));
        assert!(css.contains("sepia(25%)"));
        assert!(css.contains("blur(2.0px)"));
        assert!(css.contains("opacity(80%)"));
    }
}
