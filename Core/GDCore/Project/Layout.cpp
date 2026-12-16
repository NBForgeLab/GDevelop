/*
 * GDevelop Core
 * Copyright 2008-2016 Florian Rival (Florian.Rival@gmail.com). All rights
 * reserved. This project is released under the MIT License.
 */

#include "Layout.h"

#include <algorithm>
#include <cmath>
#include <iterator>
#include <set>
#include <vector>

#include "GDCore/CommonTools.h"
#include "GDCore/Events/Serialization.h"
#include "GDCore/Extensions/Metadata/BehaviorMetadata.h"
#include "GDCore/Extensions/Metadata/MetadataProvider.h"
#include "GDCore/Extensions/Platform.h"
#include "GDCore/IDE/SceneNameMangler.h"
#include "GDCore/Project/Behavior.h"
#include "GDCore/Project/BehaviorsSharedData.h"
#include "GDCore/Project/CustomBehaviorsSharedData.h"
#include "GDCore/Project/InitialInstance.h"
#include "GDCore/Project/Layer.h"
#include "GDCore/Tools/UUID/UUID.h"
#include "GDCore/Project/Object.h"
#include "GDCore/Project/ObjectGroup.h"
#include "GDCore/Project/ObjectGroupsContainer.h"
#include "GDCore/Project/Project.h"
#include "GDCore/Serialization/SerializerElement.h"
#include "GDCore/String.h"
#include "GDCore/Tools/Log.h"
#include "GDCore/Tools/PolymorphicClone.h"

using namespace std;

namespace gd {

gd::BehaviorsSharedData Layout::badBehaviorSharedData("", "");

SceneCamera3D::SceneCamera3D(const gd::String& name)
    : persistentUuid(UUID::MakeUuid4()), name(name) {}

bool SceneCamera3D::SetPose(double x, double y, double z, double rotationX,
                            double rotationY, double rotationZ) {
  if (!std::isfinite(x) || !std::isfinite(y) || !std::isfinite(z) ||
      !std::isfinite(rotationX) || !std::isfinite(rotationY) ||
      !std::isfinite(rotationZ))
    return false;
  this->x = x;
  this->y = y;
  this->z = z;
  this->rotationX = rotationX;
  this->rotationY = rotationY;
  this->rotationZ = rotationZ;
  hasPose = true;
  return true;
}

bool SceneCamera3D::SetOptics(double zoom, double orthographicExtent) {
  if (!std::isfinite(zoom) || zoom <= 0 ||
      !std::isfinite(orthographicExtent) || orthographicExtent <= 0)
    return false;
  this->zoom = zoom;
  this->orthographicExtent = orthographicExtent;
  return true;
}

bool SceneCamera3D::SetProjection(bool useOrthographic, double fov,
                                  double nearDistance, double farDistance) {
  if (!std::isfinite(fov) || fov <= 0 || fov >= 180 ||
      !std::isfinite(nearDistance) || nearDistance <= 0 ||
      !std::isfinite(farDistance) || farDistance <= nearDistance)
    return false;
  orthographic = useOrthographic;
  fieldOfView = fov;
  nearPlane = nearDistance;
  farPlane = farDistance;
  return true;
}

SceneCamera3D& Layout::AddSceneCamera(const gd::String& name) {
  sceneCameras.emplace_back(name);
  if (sceneCameras.size() == 1)
    activeSceneCameraId = sceneCameras.front().GetPersistentUuid();
  return sceneCameras.back();
}

bool Layout::EnsureSceneCamera(double width, double height) {
  if (!sceneCameras.empty() || !std::isfinite(width) || width <= 0 ||
      !std::isfinite(height) || height <= 0)
    return false;
  for (std::size_t i = 0; i < GetLayersCount(); ++i) {
    if (GetLayer(i).GetRenderingType() != "3d") continue;
    auto& camera = AddSceneCamera("Main");
    const double distance = height / (2 * std::tan(camera.GetFieldOfView() *
                                                  std::acos(-1.0) / 360));
    camera.SetPose(width / 2, height / 2, distance, 0, 0, 0);
    camera.SetOptics(1, height);
    return true;
  }
  return false;
}

bool Layout::RenameSceneCamera(const gd::String& id, const gd::String& name) {
  auto* target = FindSceneCamera(id);
  const auto trimmed = gd::String(name).Trim();
  if (!target || trimmed.empty()) return false;
  for (const auto& camera : sceneCameras)
    if (&camera != target && camera.GetName() == trimmed) return false;
  target->SetName(trimmed);
  return true;
}

SceneCamera3D* Layout::DuplicateSceneCamera(const gd::String& id,
                                            const gd::String& name) {
  auto* source = FindSceneCamera(id);
  const auto trimmed = gd::String(name).Trim();
  if (!source || trimmed.empty()) return nullptr;
  for (const auto& camera : sceneCameras)
    if (camera.GetName() == trimmed) return nullptr;
  sceneCameras.push_back(*source);
  auto& copy = sceneCameras.back();
  copy.persistentUuid = UUID::MakeUuid4();
  copy.SetName(trimmed);
  return &copy;
}

SceneCamera3D* Layout::FindSceneCamera(const gd::String& id) {
  for (auto& camera : sceneCameras)
    if (camera.GetPersistentUuid() == id) return &camera;
  return nullptr;
}

SceneCamera3D* Layout::GetSceneCameraAt(std::size_t index) {
  if (index >= sceneCameras.size()) return nullptr;
  return &*std::next(sceneCameras.begin(), index);
}

void Layout::SerializeSceneCamerasTo(SerializerElement& element) const {
  if (!sceneCameras.empty()) {
    element.SetStringAttribute("activeSceneCameraId", activeSceneCameraId);
    auto& cameras = element.AddChild("sceneCameras");
    cameras.ConsiderAsArrayOf("camera");
    for (const auto& camera : sceneCameras) {
      auto& data = cameras.AddChild("camera");
      data.SetStringAttribute("persistentUuid", camera.GetPersistentUuid());
      data.SetStringAttribute("name", camera.GetName());
      data.SetAttribute("orthographic", camera.IsOrthographic());
      data.SetAttribute("fieldOfView", camera.GetFieldOfView());
      data.SetAttribute("nearPlane", camera.GetNearPlane());
      data.SetAttribute("farPlane", camera.GetFarPlane());
      if (camera.HasPose()) {
        data.SetAttribute("x", camera.GetX());
        data.SetAttribute("y", camera.GetY());
        data.SetAttribute("z", camera.GetZ());
        data.SetAttribute("rotationX", camera.GetRotationX());
        data.SetAttribute("rotationY", camera.GetRotationY());
        data.SetAttribute("rotationZ", camera.GetRotationZ());
      }
      data.SetAttribute("zoom", camera.GetZoom());
      if (camera.GetOrthographicExtent() > 0)
        data.SetAttribute("orthographicExtent", camera.GetOrthographicExtent());
    }
  }
}

bool Layout::UnserializeSceneCamerasFrom(const SerializerElement& element) {
  // Parse the whole snapshot before replacing any live camera or reference.
  std::list<SceneCamera3D> parsed;
  std::set<gd::String> ids;
  std::set<gd::String> names;
  const auto start = element.GetStringAttribute("activeSceneCameraId");
  if (element.HasChild("sceneCameras")) {
    const auto& cameras = element.GetChild("sceneCameras");
    cameras.ConsiderAsArrayOf("camera");
    for (std::size_t i = 0; i < cameras.GetChildrenCount(); ++i) {
      const auto& data = cameras.GetChild(i);
      const auto id = data.GetStringAttribute("persistentUuid");
      const auto name = gd::String(data.GetStringAttribute("name")).Trim();
      if (id.empty() || !ids.insert(id).second || name.empty() ||
          !names.insert(name).second)
        return false;
      parsed.emplace_back(name);
      auto& camera = parsed.back();
      camera.persistentUuid = id;
      if (!camera.SetProjection(data.GetBoolAttribute("orthographic", false),
                                data.GetDoubleAttribute("fieldOfView", 45),
                                data.GetDoubleAttribute("nearPlane", 3),
                                data.GetDoubleAttribute("farPlane", 10000)))
        return false;
      const double zoom = data.GetDoubleAttribute("zoom", 1);
      if (!std::isfinite(zoom) || zoom <= 0) return false;
      camera.zoom = zoom;
      // Native snapshots use attributes. JSON primitives are child values.
      const auto has = [&data](const gd::String& key) {
        return data.HasAttribute(key) || data.HasChild(key);
      };
      if (has("orthographicExtent") &&
          !camera.SetOptics(zoom, data.GetDoubleAttribute("orthographicExtent")))
        return false;
      unsigned int components = 0;
      for (const char* key : {"x", "y", "z", "rotationX", "rotationY", "rotationZ"})
        if (has(key)) ++components;
      if (components && (components != 6 ||
          !camera.SetPose(data.GetDoubleAttribute("x"), data.GetDoubleAttribute("y"),
                          data.GetDoubleAttribute("z"), data.GetDoubleAttribute("rotationX"),
                          data.GetDoubleAttribute("rotationY"), data.GetDoubleAttribute("rotationZ"))))
        return false;
    }
  }
  if (parsed.empty()) {
    if (!start.empty()) return false;
    for (std::size_t i = 0; i < GetLayersCount(); ++i)
      if (GetLayer(i).GetRenderingType() == "3d") return false;
  } else if (!ids.count(start)) {
    return false;
  }
  sceneCameras.swap(parsed);
  activeSceneCameraId = start;
  return true;
}

bool Layout::SetActiveSceneCameraId(const gd::String& id) {
  if (!FindSceneCamera(id)) return false;
  activeSceneCameraId = id;
  return true;
}

bool Layout::RemoveSceneCamera(const gd::String& id) {
  if (sceneCameras.size() == 1) {
    for (std::size_t i = 0; i < GetLayersCount(); ++i)
      if (GetLayer(i).GetRenderingType() == "3d") return false;
  }
  auto target = std::find_if(sceneCameras.begin(), sceneCameras.end(),
      [&id](const SceneCamera3D& camera) { return camera.GetPersistentUuid() == id; });
  if (target == sceneCameras.end()) return false;
  if (activeSceneCameraId == id) {
    auto fallback = target == sceneCameras.begin() ? std::next(target) : sceneCameras.begin();
    activeSceneCameraId = fallback == sceneCameras.end() ? gd::String() : fallback->GetPersistentUuid();
  }
  sceneCameras.erase(target);
  return true;
}

Layout::Layout(const Layout& other)
    : objectsContainer(gd::ObjectsContainer::SourceType::Scene) {
  Init(other);
}

Layout& Layout::operator=(const Layout& other) {
  if (this != &other) Init(other);

  return *this;
}

Layout::~Layout() {};

Layout::Layout()
    : backgroundColorR(247),
      backgroundColorG(249),
      backgroundColorB(255),
      stopSoundsOnStartup(true),
      resourcesPreloading("inherit"),
      resourcesUnloading("inherit"),
      standardSortMethod(true),
      disableInputWhenNotFocused(true),
      variables(gd::VariablesContainer::SourceType::Scene),
      objectsContainer(gd::ObjectsContainer::SourceType::Scene) {}

void Layout::SetName(const gd::String& name_) {
  name = name_;
  mangledName = gd::SceneNameMangler::Get()->GetMangledSceneName(name);
};

bool Layout::HasBehaviorSharedData(const gd::String& behaviorName) {
  return behaviorsSharedData.find(behaviorName) != behaviorsSharedData.end();
}

std::vector<gd::String> Layout::GetAllBehaviorSharedDataNames() const {
  std::vector<gd::String> allNames;

  for (auto& it : behaviorsSharedData) allNames.push_back(it.first);

  return allNames;
}

const gd::BehaviorsSharedData& Layout::GetBehaviorSharedData(
    const gd::String& behaviorName) const {
  auto it = behaviorsSharedData.find(behaviorName);
  if (it != behaviorsSharedData.end()) return *it->second;

  return badBehaviorSharedData;
}

gd::BehaviorsSharedData& Layout::GetBehaviorSharedData(
    const gd::String& behaviorName) {
  auto it = behaviorsSharedData.find(behaviorName);
  if (it != behaviorsSharedData.end()) return *it->second;

  return badBehaviorSharedData;
}

const std::map<gd::String, std::unique_ptr<gd::BehaviorsSharedData> >&
Layout::GetAllBehaviorSharedData() const {
  return behaviorsSharedData;
}

gd::Layer& Layout::GetLayer(const gd::String& name) {
  return layers.GetLayer(name);
}

const gd::Layer& Layout::GetLayer(const gd::String& name) const {
  return layers.GetLayer(name);
}

gd::Layer& Layout::GetLayer(std::size_t index) {
  return layers.GetLayer(index);
}

const gd::Layer& Layout::GetLayer(std::size_t index) const {
  return layers.GetLayer(index);
}

std::size_t Layout::GetLayersCount() const { return layers.GetLayersCount(); }

bool Layout::HasLayerNamed(const gd::String& name) const {
  return layers.HasLayerNamed(name);
}
std::size_t Layout::GetLayerPosition(const gd::String& name) const {
  return layers.GetLayerPosition(name);
}

void Layout::InsertNewLayer(const gd::String& name, std::size_t position) {
  layers.InsertNewLayer(name, position);
}

void Layout::InsertLayer(const gd::Layer& layer, std::size_t position) {
  layers.InsertLayer(layer, position);
}

void Layout::RemoveLayer(const gd::String& name) { layers.RemoveLayer(name); }

void Layout::SwapLayers(std::size_t firstLayerIndex,
                        std::size_t secondLayerIndex) {
  layers.SwapLayers(firstLayerIndex, secondLayerIndex);
}

void Layout::MoveLayer(std::size_t oldIndex, std::size_t newIndex) {
  layers.MoveLayer(oldIndex, newIndex);
}

void Layout::UpdateBehaviorsSharedData(gd::Project& project) {
  std::vector<gd::String> allBehaviorsTypes;
  std::vector<gd::String> allBehaviorsNames;

  // Search in objects for the type and the name of every behaviors.
  for (std::size_t i = 0; i < objectsContainer.GetObjectsCount(); ++i) {
    std::vector<gd::String> objectBehaviors =
        objectsContainer.GetObject(i).GetAllBehaviorNames();
    for (unsigned int j = 0; j < objectBehaviors.size(); ++j) {
      auto& behavior =
          objectsContainer.GetObject(i).GetBehavior(objectBehaviors[j]);
      allBehaviorsTypes.push_back(behavior.GetTypeName());
      allBehaviorsNames.push_back(behavior.GetName());
    }
  }
  auto& globalObjects = project.GetObjects();
  for (std::size_t i = 0; i < globalObjects.GetObjectsCount(); ++i) {
    std::vector<gd::String> objectBehaviors =
        globalObjects.GetObject(i).GetAllBehaviorNames();
    for (std::size_t j = 0; j < objectBehaviors.size(); ++j) {
      auto& behavior =
          globalObjects.GetObject(i).GetBehavior(objectBehaviors[j]);
      allBehaviorsTypes.push_back(behavior.GetTypeName());
      allBehaviorsNames.push_back(behavior.GetName());
    }
  }

  // Create non existing shared data
  for (std::size_t i = 0;
       i < allBehaviorsTypes.size() && i < allBehaviorsNames.size();
       ++i) {
    const gd::String& name = allBehaviorsNames[i];

    if (behaviorsSharedData.find(name) != behaviorsSharedData.end()) continue;

    auto sharedData =
        CreateBehaviorsSharedData(project, name, allBehaviorsTypes[i]);
    if (sharedData) {
      behaviorsSharedData[name] = std::move(sharedData);
    }
  }

  // Remove useless shared data:
  // First construct the list of existing shared data.
  std::vector<gd::String> allSharedData;
  for (const auto& it : behaviorsSharedData) {
    allSharedData.push_back(it.first);
  }

  // Then delete shared data not linked to a behavior
  for (std::size_t i = 0; i < allSharedData.size(); ++i) {
    if (std::find(allBehaviorsNames.begin(),
                  allBehaviorsNames.end(),
                  allSharedData[i]) == allBehaviorsNames.end())
      behaviorsSharedData.erase(allSharedData[i]);
  }
}

std::unique_ptr<gd::BehaviorsSharedData> Layout::CreateBehaviorsSharedData(
    gd::Project& project,
    const gd::String& name,
    const gd::String& behaviorsType) {
  if (project.HasEventsBasedBehavior(behaviorsType)) {
    auto sharedData = gd::make_unique<gd::CustomBehaviorsSharedData>(
        name, project, behaviorsType);
    sharedData->InitializeContent();
    return std::move(sharedData);
  }
  const gd::BehaviorMetadata& behaviorMetadata =
      gd::MetadataProvider::GetBehaviorMetadata(project.GetCurrentPlatform(),
                                                behaviorsType);
  if (gd::MetadataProvider::IsBadBehaviorMetadata(behaviorMetadata)) {
    gd::LogWarning(
        "Tried to create a behavior shared data with an unknown type: " +
        behaviorsType + " on object " + GetName() + "!");
    // It's probably an events-based behavior that was removed.
    // Create a custom behavior shared data to preserve the properties values.
    auto sharedData = gd::make_unique<gd::CustomBehaviorsSharedData>(
        name, project, behaviorsType);
    sharedData->InitializeContent();
    return std::move(sharedData);
  }

  gd::BehaviorsSharedData* behaviorsSharedDataBluePrint =
      behaviorMetadata.GetSharedDataInstance();
  if (!behaviorsSharedDataBluePrint) return nullptr;

  auto sharedData = behaviorsSharedDataBluePrint->Clone();
  sharedData->SetName(name);
  sharedData->SetTypeName(behaviorsType);
  sharedData->InitializeContent();
  return std::unique_ptr<gd::BehaviorsSharedData>(sharedData);
}

void Layout::MakeEnvironmentLocal() {
  if (!environment) return;
  environmentEffects = environment->effects;
  environment.reset();
}

void Layout::SerializeTo(SerializerElement& element, bool asProjectMember) const {
  element.SetAttribute("name", GetName());
  element.SetAttribute("mangledName", GetMangledName());
  element.SetAttribute("r", (int)GetBackgroundColorRed());
  element.SetAttribute("v", (int)GetBackgroundColorGreen());
  element.SetAttribute("b", (int)GetBackgroundColorBlue());
  element.SetAttribute("title", GetWindowDefaultTitle());
  element.SetAttribute("standardSortMethod", standardSortMethod);
  element.SetAttribute("stopSoundsOnStartup", stopSoundsOnStartup);
  if (resourcesPreloading != "inherit")
    element.SetAttribute("resourcesPreloading", resourcesPreloading);
  if (resourcesUnloading != "inherit")
    element.SetAttribute("resourcesUnloading", resourcesUnloading);
  element.SetAttribute("disableInputWhenNotFocused",
                       disableInputWhenNotFocused);
  element.SetAttribute("renderer3DWorldScale", renderer3DWorldScale);

  editorSettings.SerializeTo(element.AddChild("uiSettings"));

  objectsContainer.GetObjectGroups().SerializeTo(
      element.AddChild("objectsGroups"));
  GetVariables().SerializeTo(element.AddChild("variables"));
  GetInitialInstances().SerializeTo(element.AddChild("instances"));
  objectsContainer.SerializeObjectsTo(element.AddChild("objects"));
  objectsContainer.SerializeFoldersTo(
      element.AddChild("objectsFolderStructure"));
  gd::EventsListSerialization::SerializeEventsTo(events,
                                                 element.AddChild("events"));

  layers.SerializeLayersTo(element.AddChild("layers"));
  // Standalone layout copies must remain portable across projects.
  if (environment && asProjectMember)
    element.SetStringAttribute("environmentId", environment->id);
  else if (GetEnvironmentEffects().GetEffectsCount())
    GetEnvironmentEffects().SerializeTo(element.AddChild("environmentEffects"));
  SerializeSceneCamerasTo(element);

  SerializerElement& behaviorDatasElement =
      element.AddChild("behaviorsSharedData");
  behaviorDatasElement.ConsiderAsArrayOf("behaviorSharedData");
  for (const auto& it : behaviorsSharedData) {
    const gd::BehaviorsSharedData& sharedData = *it.second;
    SerializerElement& dataElement =
        behaviorDatasElement.AddChild("behaviorSharedData");

    sharedData.SerializeTo(dataElement);
    dataElement.RemoveChild("type");  // The content can contain type or name
                                      // properties, remove them.
    dataElement.RemoveChild("name");
    dataElement.SetAttribute("type", sharedData.GetTypeName());
    dataElement.SetAttribute("name", sharedData.GetName());

    // Compatibility with projects saved with the removed Quick Customization:
    // the content can contain its former visibilities, remove them.
    dataElement.RemoveChild("propertiesQuickCustomizationVisibilities");
    dataElement.RemoveAttribute("quickCustomizationVisibility");
    // end of compatibility code
  }
}

bool Layout::UnserializeFrom(gd::Project& project,
                             const SerializerElement& element) {
  if (!layers.UnserializeLayersFrom(element.GetChild("layers", 0, "Layers"),
                                    element.GetStringAttribute("name", GetName())))
    return false;
  SetBackgroundColor(element.GetIntAttribute("r"),
                     element.GetIntAttribute("v"),
                     element.GetIntAttribute("b"));
  SetWindowDefaultTitle(
      element.GetStringAttribute("title", "(No title)", "titre"));
  standardSortMethod = element.GetBoolAttribute("standardSortMethod");
  stopSoundsOnStartup = element.GetBoolAttribute("stopSoundsOnStartup");
  resourcesPreloading =
      element.GetStringAttribute("resourcesPreloading", "inherit");
  resourcesUnloading =
      element.GetStringAttribute("resourcesUnloading", "inherit");
  disableInputWhenNotFocused =
      element.GetBoolAttribute("disableInputWhenNotFocused");
  renderer3DWorldScale =
      element.GetDoubleAttribute("renderer3DWorldScale", 100);

  editorSettings.UnserializeFrom(
      element.GetChild("uiSettings", 0, "UISettings"));

  objectsContainer.GetObjectGroups().UnserializeFrom(
      element.GetChild("objectsGroups", 0, "GroupesObjets"));
  gd::EventsListSerialization::UnserializeEventsFrom(
      project, GetEvents(), element.GetChild("events", 0, "Events"));

  objectsContainer.UnserializeObjectsFrom(
      project, element.GetChild("objects", 0, "Objets"));
  if (element.HasChild("objectsFolderStructure")) {
    objectsContainer.UnserializeFoldersFrom(
        project, element.GetChild("objectsFolderStructure", 0));
  }
  objectsContainer.AddMissingObjectsInRootFolder();

  initialInstances.UnserializeFrom(
      project, element.GetChild("instances", 0, "Positions"));
  variables.UnserializeFrom(element.GetChild("variables", 0, "Variables"));

  environment.reset();
  environmentEffects.Clear();
  if (element.HasAttribute("environmentId") || element.HasChild("environmentId")) {
    const auto id = element.GetStringAttribute("environmentId");
    if (!project.LinkEnvironment(*this, id))
      gd::LogError("Unresolved environment " + id + " in scene " + GetName());
  } else if (element.HasChild("environmentEffects"))
    environmentEffects.UnserializeFrom(element.GetChild("environmentEffects"));

  sceneCameras.clear();
  activeSceneCameraId.clear();
  if (!UnserializeSceneCamerasFrom(element) && element.HasChild("sceneCameras"))
    gd::LogError("Invalid camera list in scene " + GetName());
  EnsureSceneCamera(project.GetGameResolutionWidth(),
                    project.GetGameResolutionHeight());

  // Compatibility with GD <= 4
  gd::String deprecatedTag1 = "automatismsSharedData";
  gd::String deprecatedTag2 = "automatismSharedData";
  if (!element.HasChild(deprecatedTag1)) {
    deprecatedTag1 = "AutomatismsSharedDatas";
    deprecatedTag2 = "AutomatismSharedDatas";
  }
  // end of compatibility code

  SerializerElement& behaviorsDataElement =
      element.GetChild("behaviorsSharedData", 0, deprecatedTag1);
  behaviorsDataElement.ConsiderAsArrayOf("behaviorSharedData", deprecatedTag2);
  for (unsigned int i = 0; i < behaviorsDataElement.GetChildrenCount(); ++i) {
    SerializerElement& sharedDataElement = behaviorsDataElement.GetChild(i);
    gd::String type =
        sharedDataElement.GetStringAttribute("type", "", "Type")
            .FindAndReplace("Automatism",
                            "Behavior");  // Compatibility with GD <= 4
    gd::String name = sharedDataElement.GetStringAttribute("name", "", "Name");

    auto sharedData = CreateBehaviorsSharedData(project, name, type);
    if (sharedData) {
      // Compatibility with GD <= 4.0.98
      // If there is only one child called "content" (in addition to "type" and
      // "name"), it's the content of a JavaScript behavior. Move the content
      // out of the "content" object (to put it directly at the root of the
      // behavior shared data element).
      if (sharedDataElement.HasChild("content")) {
        sharedData->UnserializeFrom(sharedDataElement.GetChild("content"));
      }
      // end of compatibility code
      else {
        sharedData->UnserializeFrom(sharedDataElement);
      }

      behaviorsSharedData[name] = std::move(sharedData);
    }
  }
  return true;
}

void Layout::Init(const Layout& other) {
  SetName(other.name);
  backgroundColorR = other.backgroundColorR;
  backgroundColorG = other.backgroundColorG;
  backgroundColorB = other.backgroundColorB;
  standardSortMethod = other.standardSortMethod;
  title = other.title;
  stopSoundsOnStartup = other.stopSoundsOnStartup;
  resourcesPreloading = other.resourcesPreloading;
  resourcesUnloading = other.resourcesUnloading;
  disableInputWhenNotFocused = other.disableInputWhenNotFocused;
  renderer3DWorldScale = other.renderer3DWorldScale;
  initialInstances = other.initialInstances;
  layers = other.layers;
  environment.reset();
  environmentEffects = other.GetEnvironmentEffects();
  sceneCameras = other.sceneCameras;
  activeSceneCameraId = other.activeSceneCameraId;
  variables = other.GetVariables();

  objectsContainer = other.objectsContainer;

  behaviorsSharedData.clear();
  for (const auto& it : other.behaviorsSharedData) {
    behaviorsSharedData[it.first] =
        std::unique_ptr<gd::BehaviorsSharedData>(it.second->Clone());
  }

  events = other.events;
  editorSettings = other.editorSettings;
}

std::vector<gd::String> GetHiddenLayers(const Layout& layout) {
  std::vector<gd::String> hiddenLayers;
  for (std::size_t i = 0; i < layout.GetLayersCount(); ++i) {
    if (!layout.GetLayer(i).GetVisibility()) {
      hiddenLayers.push_back(layout.GetLayer(i).GetName());
    }
  }

  return hiddenLayers;
}

gd::String GD_CORE_API GetTypeOfObject(const gd::ObjectsContainer& project,
                                       const gd::ObjectsContainer& layout,
                                       gd::String name,
                                       bool searchInGroups) {
  gd::String type;

  // Search in objects.
  if (layout.HasObjectNamed(name))
    type = layout.GetObject(name).GetType();
  else if (project.HasObjectNamed(name))
    type = project.GetObject(name).GetType();

  // Search in groups.
  // Currently, a group is considered as the "intersection" of all of its
  // objects. Search "groups is the intersection of its objects" in the
  // codebase.
  else if (searchInGroups) {
    // A group of the layout shadows a global group with the same name: only
    // the most local group is considered (as done for objects, and by
    // gd::ObjectsContainersList::ExpandObjectName when generating code).
    const gd::ObjectsContainer* container = nullptr;
    if (layout.GetObjectGroups().Has(name)) {
      container = &layout;
    } else if (project.GetObjectGroups().Has(name)) {
      container = &project;
    }
    if (container) {
      // Verifying now that all objects have the same type.
      const vector<gd::String>& groupsObjects =
          container->GetObjectGroups().Get(name).GetAllObjectsNames();
      // Empty groups don't have any type.
      if (groupsObjects.empty()) {
        return "";
      }
      type = GetTypeOfObject(project, layout, groupsObjects[0], false);
      for (std::size_t j = 1; j < groupsObjects.size(); ++j) {
        if (GetTypeOfObject(project, layout, groupsObjects[j], false) != type)
          return "";  // The group has more than one type.
      }
    }
  }
  return type;
}

void GD_CORE_API
FilterBehaviorNamesFromObject(const gd::Object& object,
                              const gd::String& behaviorType,
                              std::vector<gd::String>& behaviorNames) {
  for (size_t i = 0; i < behaviorNames.size();) {
    auto& behaviorName = behaviorNames[i];
    if (!object.HasBehaviorNamed(behaviorName) ||
        object.GetBehavior(behaviorName).GetTypeName() != behaviorType) {
      behaviorNames.erase(behaviorNames.begin() + i);
    } else {
      ++i;
    }
  }
}

std::vector<gd::String> GD_CORE_API
GetBehaviorNamesInObjectOrGroup(const gd::ObjectsContainer& project,
                                const gd::ObjectsContainer& layout,
                                const gd::String& objectOrGroupName,
                                const gd::String& behaviorType,
                                bool searchInGroups) {
  // Search in objects.
  if (layout.HasObjectNamed(objectOrGroupName)) {
    auto& object = layout.GetObject(objectOrGroupName);
    auto behaviorNames = object.GetAllBehaviorNames();
    FilterBehaviorNamesFromObject(object, behaviorType, behaviorNames);
    return behaviorNames;
  }
  if (project.HasObjectNamed(objectOrGroupName)) {
    auto& object = project.GetObject(objectOrGroupName);
    auto behaviorNames = object.GetAllBehaviorNames();
    FilterBehaviorNamesFromObject(object, behaviorType, behaviorNames);
    return behaviorNames;
  }

  if (!searchInGroups) {
    std::vector<gd::String> behaviorNames;
    return behaviorNames;
  }

  // Search in groups.
  // Currently, a group is considered as the "intersection" of all of its
  // objects. Search "groups is the intersection of its objects" in the
  // codebase.
  const gd::ObjectsContainer* container;
  if (layout.GetObjectGroups().Has(objectOrGroupName)) {
    container = &layout;
  } else if (project.GetObjectGroups().Has(objectOrGroupName)) {
    container = &project;
  } else {
    std::vector<gd::String> behaviorNames;
    return behaviorNames;
  }
  const vector<gd::String>& groupsObjects =
      container->GetObjectGroups().Get(objectOrGroupName).GetAllObjectsNames();

  // Empty groups don't contain any behavior.
  if (groupsObjects.empty()) {
    std::vector<gd::String> behaviorNames;
    return behaviorNames;
  }

  // Compute the intersection of the behaviors of all objects.
  std::vector<gd::String> behaviorNames;
  size_t objectIndex = 0;
  // Look for a first that object exists
  for (; objectIndex < groupsObjects.size(); objectIndex++) {
    auto &objectName = groupsObjects[objectIndex];
    if (layout.HasObjectNamed(objectName) ||
        project.HasObjectNamed(objectName)) {
      behaviorNames = GetBehaviorNamesInObjectOrGroup(
          project, layout, groupsObjects[objectIndex], behaviorType, false);
      objectIndex++;
      break;
    }
  }
  for (; objectIndex < groupsObjects.size(); objectIndex++) {
    auto& objectName = groupsObjects[objectIndex];

    if (layout.HasObjectNamed(objectName)) {
      auto& object = layout.GetObject(objectName);
      FilterBehaviorNamesFromObject(object, behaviorType, behaviorNames);
      return behaviorNames;
    }
    if (project.HasObjectNamed(objectName)) {
      auto& object = project.GetObject(objectName);
      FilterBehaviorNamesFromObject(object, behaviorType, behaviorNames);
      return behaviorNames;
    }
    if (behaviorNames.size() == 0) {
      return behaviorNames;
    }
  }
  return behaviorNames;
}

bool GD_CORE_API HasBehaviorInObjectOrGroup(const gd::ObjectsContainer& project,
                                            const gd::ObjectsContainer& layout,
                                            const gd::String& objectOrGroupName,
                                            const gd::String& behaviorName,
                                            bool searchInGroups) {
  // Search in objects.
  if (layout.HasObjectNamed(objectOrGroupName)) {
    return layout.GetObject(objectOrGroupName).HasBehaviorNamed(behaviorName);
  }
  if (project.HasObjectNamed(objectOrGroupName)) {
    return project.GetObject(objectOrGroupName).HasBehaviorNamed(behaviorName);
  }

  if (!searchInGroups) {
    return false;
  }

  // Search in groups.
  // Currently, a group is considered as the "intersection" of all of its
  // objects. Search "groups is the intersection of its objects" in the
  // codebase.
  const gd::ObjectsContainer* container;
  if (layout.GetObjectGroups().Has(objectOrGroupName)) {
    container = &layout;
  } else if (project.GetObjectGroups().Has(objectOrGroupName)) {
    container = &project;
  } else {
    return false;
  }
  const vector<gd::String>& groupsObjects =
      container->GetObjectGroups().Get(objectOrGroupName).GetAllObjectsNames();

  // Empty groups don't contain any behavior.
  if (groupsObjects.empty()) {
    return false;
  }

  // Check that all objects have the behavior.
  for (auto&& objectName : groupsObjects) {
    if (!layout.HasObjectNamed(objectName) &&
        !project.HasObjectNamed(objectName)) {
      continue;
    }
    if (!HasBehaviorInObjectOrGroup(
            project, layout, objectName, behaviorName, false)) {
      return false;
    }
  }
  return true;
}

bool GD_CORE_API HasDefaultBehavior(const gd::ObjectsContainer& project,
                                   const gd::ObjectsContainer& layout,
                                   gd::String objectOrGroupName,
                                   gd::String behaviorName,
                                   bool searchInGroups) {
  // Search in objects.
  if (layout.HasObjectNamed(objectOrGroupName)) {
    auto& object = layout.GetObject(objectOrGroupName);
    return object.HasBehaviorNamed(behaviorName) &&
           object.GetBehavior(behaviorName).IsDefaultBehavior();
  }
  if (project.HasObjectNamed(objectOrGroupName)) {
    auto& object = project.GetObject(objectOrGroupName);
    return object.HasBehaviorNamed(behaviorName) &&
           object.GetBehavior(behaviorName).IsDefaultBehavior();
  }

  if (!searchInGroups) {
    return false;
  }

  // Search in groups.
  // Currently, a group is considered as the "intersection" of all of its
  // objects. Search "groups is the intersection of its objects" in the
  // codebase.
  const gd::ObjectsContainer* container;
  if (layout.GetObjectGroups().Has(objectOrGroupName)) {
    container = &layout;
  } else if (project.GetObjectGroups().Has(objectOrGroupName)) {
    container = &project;
  } else {
    return false;
  }
  const vector<gd::String>& groupsObjects =
      container->GetObjectGroups().Get(objectOrGroupName).GetAllObjectsNames();

  // Empty groups don't contain any behavior.
  if (groupsObjects.empty()) {
    return false;
  }

  // Check that all objects have the same type.
  for (auto&& objectName : groupsObjects) {
    if (!layout.HasObjectNamed(objectName) &&
        !project.HasObjectNamed(objectName)) {
      continue;
    }
    if (!HasDefaultBehavior(project, layout, objectName, behaviorName, false)) {
      return false;
    }
  }
  return true;
}

gd::String GD_CORE_API
GetTypeOfBehaviorInObjectOrGroup(const gd::ObjectsContainer& project,
                                 const gd::ObjectsContainer& layout,
                                 const gd::String& objectOrGroupName,
                                 const gd::String& behaviorName,
                                 bool searchInGroups) {
  // Search in objects.
  if (layout.HasObjectNamed(objectOrGroupName)) {
    auto& object = layout.GetObject(objectOrGroupName);
    return object.HasBehaviorNamed(behaviorName)
               ? object.GetBehavior(behaviorName).GetTypeName()
               : "";
  }
  if (project.HasObjectNamed(objectOrGroupName)) {
    auto& object = project.GetObject(objectOrGroupName);
    return object.HasBehaviorNamed(behaviorName)
               ? object.GetBehavior(behaviorName).GetTypeName()
               : "";
  }

  if (!searchInGroups) {
    return "";
  }

  // Search in groups.
  // Currently, a group is considered as the "intersection" of all of its
  // objects. Search "groups is the intersection of its objects" in the
  // codebase.
  const gd::ObjectsContainer* container;
  if (layout.GetObjectGroups().Has(objectOrGroupName)) {
    container = &layout;
  } else if (project.GetObjectGroups().Has(objectOrGroupName)) {
    container = &project;
  } else {
    return "";
  }
  const vector<gd::String>& groupsObjects =
      container->GetObjectGroups().Get(objectOrGroupName).GetAllObjectsNames();

  // Empty groups don't contain any behavior.
  if (groupsObjects.empty()) {
    return "";
  }

  // Check that all objects have the behavior with the same type.
  size_t objectIndex = 0;
  gd::String behaviorType = "";
  // Look for a first that object exists
  for (; objectIndex < groupsObjects.size(); objectIndex++) {
    auto &objectName = groupsObjects[objectIndex];
    if (layout.HasObjectNamed(objectName) ||
        project.HasObjectNamed(objectName)) {
      behaviorType = GetTypeOfBehaviorInObjectOrGroup(
          project, layout, groupsObjects[objectIndex], behaviorName, false);
      objectIndex++;
      break;
    }
  }
  for (; objectIndex < groupsObjects.size(); objectIndex++) {
    auto &objectName = groupsObjects[objectIndex];
    if (!layout.HasObjectNamed(objectName) &&
        !project.HasObjectNamed(objectName)) {
      continue;
    }
    if (GetTypeOfBehaviorInObjectOrGroup(project, layout, objectName,
                                         behaviorName, false) != behaviorType) {
      return "";
    }
  }
  return behaviorType;
}

gd::String GD_CORE_API GetTypeOfBehavior(const gd::ObjectsContainer& project,
                                         const gd::ObjectsContainer& layout,
                                         gd::String name,
                                         bool searchInGroups) {
  for (std::size_t i = 0; i < layout.GetObjectsCount(); ++i) {
    const auto& object = layout.GetObject(i);
    if (object.HasBehaviorNamed(name)) {
      return object.GetBehavior(name).GetTypeName();
    }
  }

  for (std::size_t i = 0; i < project.GetObjectsCount(); ++i) {
    const auto& object = project.GetObject(i);
    if (object.HasBehaviorNamed(name)) {
      return object.GetBehavior(name).GetTypeName();
    }
  }

  return "";
}

vector<gd::String> GD_CORE_API
GetBehaviorsOfObject(const gd::ObjectsContainer& project,
                     const gd::ObjectsContainer& layout,
                     const gd::String& name,
                     bool searchInGroups) {
  bool behaviorsAlreadyInserted = false;
  vector<gd::String> behaviors;

  // Search in objects
  if (layout.HasObjectNamed(name))  // We check first layout's objects' list.
  {
    std::vector<gd::String> objectBehaviors =
        layout.GetObject(name).GetAllBehaviorNames();
    std::copy(objectBehaviors.begin(),
              objectBehaviors.end(),
              back_inserter(behaviors));
    behaviorsAlreadyInserted = true;
  } else if (project.HasObjectNamed(name))  // Then the global object list
  {
    vector<gd::String> objectBehaviors =
        project.GetObject(name).GetAllBehaviorNames();
    std::copy(objectBehaviors.begin(),
              objectBehaviors.end(),
              back_inserter(behaviors));
    behaviorsAlreadyInserted = true;
  }

  // Search in groups
  // Currently, a group is considered as the "intersection" of all of its
  // objects. Search "groups is the intersection of its objects" in the
  // codebase.
  if (!behaviorsAlreadyInserted && searchInGroups) {
    // A group of the layout shadows a global group with the same name: only
    // the most local group is considered (as done for objects, and by
    // gd::ObjectsContainersList::ExpandObjectName when generating code).
    const gd::ObjectsContainer* container = nullptr;
    if (layout.GetObjectGroups().Has(name)) {
      container = &layout;
    } else if (project.GetObjectGroups().Has(name)) {
      container = &project;
    }
    if (container) {
      // Verifying now that all objects have common behaviors.
      const vector<gd::String>& groupsObjects =
          container->GetObjectGroups().Get(name).GetAllObjectsNames();
      for (std::size_t objectIndex = 0; objectIndex < groupsObjects.size();
           ++objectIndex) {
        auto& objectName = groupsObjects[objectIndex];
        if (!layout.HasObjectNamed(objectName) &&
            !project.HasObjectNamed(objectName)) {
          continue;
        }
        // Get behaviors of the object of the group and delete behavior which
        // are not in commons.
        vector<gd::String> objectBehaviors =
            GetBehaviorsOfObject(project, layout, objectName, false);
        if (!behaviorsAlreadyInserted) {
          behaviorsAlreadyInserted = true;
          behaviors = objectBehaviors;
        } else {
          for (std::size_t a = 0; a < behaviors.size(); ++a) {
            if (find(objectBehaviors.begin(),
                     objectBehaviors.end(),
                     behaviors[a]) == objectBehaviors.end()) {
              behaviors.erase(behaviors.begin() + a);
              --a;
            }
          }
        }
      }
    }
  }

  return behaviors;
}

}  // namespace gd
