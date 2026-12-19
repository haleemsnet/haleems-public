// No raw document spreads. Only published public presentation fields leave the dataset.
const photo = "{asset,crop,hotspot,alt,caption,credit}";
const seo =
  "title,description,socialTitle,socialDescription,canonical,indexable,organization,organizationDescription,share" +
  photo;
const order = "|order(featured desc,order asc,_id asc)";
const where = (type: string) =>
  '_type=="' + type + '" && !(_id in path("drafts.**")) && !(_id in path("versions.**"))';
const one = (type: string) => "*[" + where(type) + ' && _id=="' + type + '"][0]';
const list = (type: string, check = "visible==true") =>
  "*[" + where(type) + " && " + check + "]" + order;
const location = '"location":select(location->showOnMap==true=>location->title)';
const live = `
"services":${list("connectivityService")}{_id,title,"slug":slug.current,summary,description,category,icon,image${photo},status,ctaUrl,ctaLabel},
"locations":${list("coverageLocation", "showOnMap==true && defined(coordinates.lat) && defined(coordinates.lng)")}{_id,showOnMap,title,area,lga,city,state,address,landmark,coordinates,status,radiusMetres,summary,description,verified,estimatedLaunch,launched,photos[]${photo},"services":services[]->[visible==true].category},
"contact":${one("contactSettings")}{email,supportEmail,businessEmail,phone,secondaryPhone,whatsapp,address,office,businessHours,supportHours,social[]{label,url},title,description},
"albums":${list("infrastructureGallery")}{_id,title,description,category,captured,${location},image${photo},photos[]${photo}},
"banner":${one("generalSettings")}.banner._ref,
"announcements":${list("announcement", "(homepage==true || _id==" + one("generalSettings") + ".banner._ref) && dateTime(published)<=dateTime(now()) && (!defined(expires)||dateTime(expires)>dateTime(now()))")}{_id,title,summary,body,image${photo},category,published,expires,homepage,${location}}`;
export const refreshQuery = "{" + live + "}";
export const buildQuery = `{${live},
"home":${one("homepage")}{tag,headline,accent,intro,explore,discover,primaryUrl,secondaryUrl,solutions,serviceNote,mapTitle,mapNote,flowTitle,flowNote,flow,stepsTitle,steps,aboutTitle,aboutCopy,why,values,partner,partnerText,expand,expandCopy,fieldTitle,questions,hiddenSections,sectionOrder},
"general":${one("generalSettings")}{companyName,tagline,summary,description,copyright,defaultLanguage,website,social[]{label,url},lightLogo${photo},darkLogo${photo},favicon${photo},share${photo}},
"app":${one("mobileShowcase")}{title,description,features,screenshots[]${photo},androidUrl,iosUrl,androidStatus,iosStatus,webUrl,visible},
"seo":${one("seoSettings")}{${seo}},
"expansion":${list("networkExpansion")}{_id,title,description,stage,target,${location},photos[]${photo}},
"partners":${list("partner", "visible==true && approved==true")}{_id,name,description,website,image${photo}},
"faqs":${list("faq")}{_id,question,answer},
"legal":${list("legalPage", "approved==true")}{_id,title,"slug":slug.current,body,updated,effective,version,seo{${seo}}}}`;
